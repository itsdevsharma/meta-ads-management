import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  Boxes,
  ChartNoAxesCombined,
  ChevronRight,
  Compass,
  FilePenLine,
  Fingerprint,
  FlaskConical,
  Layers3,
  LayoutDashboard,
  LogOut,
  Menu,
  Plug,
  ScanSearch,
  Sparkles,
  X,
} from 'lucide-react';
import { Brand } from './Brand';
import { useAuth } from '../state/auth';

const groups = [
  {
    title: 'Workspace',
    items: [
      { path: '/', name: 'Overview', icon: LayoutDashboard },
      { path: '/analytics', name: 'Analytics', icon: ChartNoAxesCombined },
      { path: '/ai', name: 'AI analyst', icon: Sparkles },
    ],
  },
  {
    title: 'Planning',
    items: [
      { path: '/campaign-drafts', name: 'Campaign drafts', icon: Layers3 },
      { path: '/creative-briefs', name: 'Creative briefs', icon: FilePenLine },
      { path: '/brand-kits', name: 'Brand kits', icon: Fingerprint },
      { path: '/research', name: 'Market research', icon: ScanSearch },
    ],
  },
  {
    title: 'Evaluation',
    items: [
      { path: '/learning', name: 'Learning candidates', icon: BookOpen },
      { path: '/autonomy', name: 'Autonomy simulation', icon: FlaskConical },
      { path: '/shadow', name: 'Shadow evaluation', icon: Activity },
    ],
  },
  {
    title: 'Settings',
    items: [
      { path: '/business-profile', name: 'Business profile', icon: Boxes },
      { path: '/meta', name: 'Meta connections', icon: Plug },
    ],
  },
];
export function WorkspaceShell() {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const toggle = useRef<HTMLButtonElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const group =
    groups.find((g) => g.items.some((i) => i.path === pathname)) ?? groups[0];
  const name = group.items.find((i) => i.path === pathname)?.name ?? 'Overview';
  useEffect(() => {
    document.title = `${name} · Roboniq`;
    setOpen(false);
    window.scrollTo(0, 0);
    content.current?.focus({ preventScroll: true });
  }, [pathname, name]);
  function close() {
    setOpen(false);
    toggle.current?.focus();
  }
  return (
    <div
      className="shell"
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') close();
      }}
    >
      <a className="skip" href="#workspace-content">
        Skip to content
      </a>
      <header className="mobile-bar">
        <Brand />
        <button
          ref={toggle}
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-expanded={open}
          aria-controls="workspace-nav"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </header>
      <aside id="workspace-nav" className={`sidebar ${open ? 'expanded' : ''}`}>
        <div className="desktop-brand">
          <Brand />
        </div>
        <nav aria-label="Workspace navigation">
          {groups.map((g) => (
            <div className="nav-group" key={g.title}>
              <p>{g.title}</p>
              {g.items.map(({ path, name, icon: Icon }) => (
                <NavLink
                  end
                  key={path}
                  to={path}
                  onClick={() => setOpen(false)}
                >
                  <Icon size={17} />
                  {name}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="identity">
          <b>{user?.name?.slice(0, 1)}</b>
          <span>{user?.name}</span>
          <button
            title="Sign out"
            aria-label="Sign out"
            onClick={() =>
              void logout().catch(() =>
                setError('Sign-out failed. Please try again.'),
              )
            }
          >
            <LogOut size={17} />
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
      </aside>
      <div className="work-area">
        <div className="crumb">
          <Compass size={16} />
          {group.title}
          <ChevronRight size={14} />
          <strong>{name}</strong>
        </div>
        <div id="workspace-content" ref={content} tabIndex={-1}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
