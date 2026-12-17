import { useEffect, useState } from 'react';
import { api } from '../api/client';
import type { Account, Workspace } from '../types';

type Status = {
  gates: {name:string; requirement:string; status:string}[];
  coverage: {days:number; first:string; last:string; lastSync:string} | null;
  latestJob: {status:string; level:string; start:string; end:string; errorCode?:string} | null;
  ownerSimulations:number;
};

function Evidence({ workspace, account }: {workspace:string; account:string}) {
  const [state, setState] = useState<Status>();
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    api<Status>(`/v1/workspaces/${workspace}/accounts/${account}/shadow`, {signal:controller.signal})
      .then(setState).catch(e => { if (!controller.signal.aborted) setError(e.message); });
    return () => controller.abort();
  }, [workspace, account]);
  if (error) return <p role="alert">{error}</p>;
  if (!state) return <p>Loading evidence…</p>;
  const { coverage, latestJob } = state;
  return <section className="space-y-3 text-sm">
    <h2 className="font-semibold">Shadow mode · Phase 15 blocked</h2>
    <p>Stored Meta account insights: {coverage ? `${coverage.days} distinct days between ${coverage.first} and ${coverage.last}. Last stored sync ${coverage.lastSync}.` : 'No account-level rows.'}</p>
    <p>Latest sync job: {latestJob ? `${latestJob.level}, ${latestJob.start} to ${latestJob.end} · ${latestJob.status} ${latestJob.errorCode ?? ''}` : 'None recorded.'}</p>
    <p>Owner-entered hypothetical budget simulations: {state.ownerSimulations}</p>
    <table className="text-left w-full"><thead><tr><th>Gate</th><th>Status</th><th>Required evidence</th></tr></thead><tbody>
    {state.gates.map(g => <tr key={g.name} className="border-t"><td className="py-2">{g.name}</td><td>{g.status}</td><td>{g.requirement}</td></tr>)}</tbody></table>
  </section>;
}
function Accounts({workspace}:{workspace:string}) {
  const [accounts,setAccounts]=useState<Account[]>();
  const [account,setAccount]=useState('');
  const [error,setError]=useState('');
  useEffect(()=>{const c=new AbortController();api<Account[]>(`/workspaces/${workspace}/accounts`,{signal:c.signal}).then(a=>{setAccounts(a);setAccount(a[0]?._id??'');}).catch(e=>{if(!c.signal.aborted)setError(e.message);});return ()=>c.abort();},[workspace]);
  if(error)return <p role="alert">{error}</p>;
  if(!accounts)return <p>Loading accounts…</p>;
  if(!accounts.length)return <p>No advertising accounts are stored in this workspace.</p>;
  return <><label>Ad account <select value={account} onChange={e=>setAccount(e.target.value)}>{accounts.map(a=><option key={a._id} value={a._id}>{a.name}</option>)}</select></label><Evidence key={account} workspace={workspace} account={account}/></>;
}
export function ShadowPage(){
  const [spaces,setSpaces]=useState<Workspace[]>();
  const [workspace,setWorkspace]=useState('');
  const [error,setError]=useState('');
  useEffect(()=>{const c=new AbortController();api<Workspace[]>('/workspaces',{signal:c.signal}).then(w=>{setSpaces(w);setWorkspace(w[0]?._id??'');}).catch(e=>{if(!c.signal.aborted)setError(e.message);});return ()=>c.abort();},[]);
  return <main className="max-w-4xl mx-auto p-5 space-y-4"><h1 className="text-xl font-semibold">Shadow evaluation</h1>
    {error?<p role="alert">{error}</p>:!spaces?<p>Loading workspaces…</p>:spaces.length?<label>Workspace <select value={workspace} onChange={e=>setWorkspace(e.target.value)}>{spaces.map(w=><option key={w._id} value={w._id}>{w.name}</option>)}</select></label>:<p>No workspace available.</p>}
    {workspace&&<Accounts key={workspace} workspace={workspace}/>}</main>;
}
