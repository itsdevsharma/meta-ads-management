import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChartNoAxesCombined,
  FilePenLine,
  Layers3,
  Plug,
} from 'lucide-react';
import { api } from '../api/client';
import type { Account, Workspace } from '../types';
import { BoardDrawing } from './BoardDrawing';

const shortcuts = [
  {
    path: '/campaign-drafts',
    name: 'Campaign drafts',
    description: 'Plan campaigns and review proposals.',
    icon: Layers3,
  },
  {
    path: '/creative-briefs',
    name: 'Creative briefs',
    description: 'Develop briefs for product advertising.',
    icon: FilePenLine,
  },
  {
    path: '/analytics',
    name: 'Analytics',
    description: 'Explore synchronized Meta insights.',
    icon: ChartNoAxesCombined,
  },
];
function AccountList({ workspace }: { workspace: string }) {
  const [accounts, setAccounts] = useState<Account[]>();
  const [error, setError] = useState('');
  useEffect(() => {
    const c = new AbortController();
    api<Account[]>(`/workspaces/${workspace}/accounts`, { signal: c.signal })
      .then(setAccounts)
      .catch((e) => {
        if (!c.signal.aborted) setError(e.message);
      });
    return () => c.abort();
  }, [workspace]);
  if (error) return <p role="alert">{error}</p>;
  if (!accounts) return <p role="status">Loading accounts…</p>;
  return accounts.length ? (
    <ul className="accounts">
      {accounts.map((a) => (
        <li key={a._id}>
          <Plug size={17} />
          <strong>{a.name}</strong>
          <small>{a.externalId}</small>
        </li>
      ))}
    </ul>
  ) : (
    <div className="account-empty">
      <Plug size={25} />
      <div>
        <strong>No advertising accounts connected</strong>
        <p>Connect a Meta account to synchronize advertising data.</p>
      </div>
      <Link className="primary" to="/meta">
        Set up connection <ArrowRight size={15} />
      </Link>
    </div>
  );
}
export function Dashboard() {
  const [spaces, setSpaces] = useState<Workspace[]>();
  const [workspace, setWorkspace] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    const c = new AbortController();
    api<Workspace[]>('/workspaces', { signal: c.signal })
      .then((rows) => {
        setSpaces(rows);
        setWorkspace(rows[0]?._id ?? '');
      })
      .catch((e) => {
        if (!c.signal.aborted) setError(e.message);
      });
    return () => c.abort();
  }, []);
  return (
    <main className="overview">
      <div className="overview-hero">
        <div>
          <div className="eyebrow">
            <span className="line" />
            Roboniq / Ad operations
          </div>
          <h1>Workspace overview</h1>
          <p>
            Plan campaigns, review creative work, and explore account
            performance.
          </p>
        </div>
        <BoardDrawing />
      </div>
      <div className="account-heading">
        <h2>Quick access</h2>
        <Link className="primary" to="/meta"><Plug size={16} /> Meta connections</Link>
      </div>
      <div className="shortcut-grid">
        {shortcuts.map(({ path, name, description, icon: Icon }) => (
          <Link key={path} to={path}>
            <div>
              <Icon size={22} />
              <ArrowRight size={16} />
            </div>
            <h3>{name}</h3>
            <p>{description}</p>
          </Link>
        ))}
      </div>
      <div className="account-heading">
        <h2>Advertising accounts</h2>
        {spaces?.length ? (
          <label>
            Workspace
            <select
              value={workspace}
              onChange={(e) => setWorkspace(e.target.value)}
            >
              {spaces.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>
      {error ? (
        <p role="alert">{error}</p>
      ) : !spaces ? (
        <p role="status">Loading workspaces…</p>
      ) : workspace ? (
        <AccountList key={workspace} workspace={workspace} />
      ) : (
        <p>No workspace is available for this account.</p>
      )}
    </main>
  );
}
