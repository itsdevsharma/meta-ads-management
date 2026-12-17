import { useEffect, useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Mail,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../state/auth';
import type { User } from '../types';
import { Brand } from '../layouts/Brand';
import { BoardDrawing } from '../layouts/BoardDrawing';

export function AuthPage({ register = false }: { register?: boolean }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    document.title = `${register ? 'Create workspace' : 'Sign in'} · Roboniq`;
  }, [register]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setBusy(true);
    const body = Object.fromEntries(new FormData(e.currentTarget));
    try {
      setUser(
        await api<User>(`/auth/${register ? 'register' : 'login'}`, {
          method: 'POST',
          body: JSON.stringify(body),
        }),
      );
      navigate('/', { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Request failed');
    } finally {
      setBusy(false);
    }
  }
  if (user) return <Navigate to="/" replace />;
  return (
    <main className="auth-layout">
      <section className="auth-panel">
        <Brand />
        <div className="auth-center">
          <div className="eyebrow">
            <span className="indicator" />
            Workspace access
          </div>
          <h1>{register ? 'Create a workspace' : 'Welcome back.'}</h1>
          <p className="auth-intro">
            {register
              ? 'Set up your private advertising workspace.'
              : 'Sign in to your Roboniq advertising workspace.'}
          </p>
          <form onSubmit={submit}>
            {register && (
              <>
                <label>
                  Full name
                  <input name="name" autoComplete="name" required />
                </label>
                <label>
                  Workspace name
                  <input
                    name="workspaceName"
                    autoComplete="organization"
                    required
                  />
                </label>
              </>
            )}
            <label>
              Email address
              <span className="field-icon">
                <Mail size={17} />
                <input
                  name="email"
                  type="email"
                  autoComplete="username"
                  placeholder="you@roboniq.com"
                  required
                />
              </span>
            </label>
            <label htmlFor="password">Password</label>
            <div className="field-icon password-field">
              <KeyRound size={17} />
              <input
                id="password"
                name="password"
                type={visible ? 'text' : 'password'}
                minLength={register ? 12 : undefined}
                autoComplete={register ? 'new-password' : 'current-password'}
                placeholder={
                  register ? 'At least 12 characters' : 'Enter your password'
                }
                required
              />
              <button
                type="button"
                aria-label={visible ? 'Hide password' : 'Show password'}
                onClick={() => setVisible(!visible)}
              >
                {visible ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {error && <p role="alert">{error}</p>}
            <button className="primary auth-submit" disabled={busy}>
              {busy
                ? 'Please wait…'
                : register
                  ? 'Create workspace'
                  : 'Sign in'}
              <ArrowRight size={17} />
            </button>
          </form>
          <p className="auth-switch">
            {register ? 'Already have an account?' : 'New to Roboniq?'}{' '}
            <Link to={register ? '/login' : '/register'}>
              {register ? 'Sign in' : 'Create an account'}
            </Link>
          </p>
        </div>
        <small className="private">
          <LockKeyhole size={14} /> Private workspace
        </small>
      </section>
      <aside className="auth-art">
        <div className="art-heading">
          <div className="eyebrow">
            <span className="line" />
            Roboniq / Ad operations
          </div>
          <h2>
            Advertising
            <br />
            <em>workspace.</em>
          </h2>
        </div>
        <div className="drawing-wrap">
          <BoardDrawing />
        </div>
        <div className="figure-caption">
          <span>FIG. 01</span> Control board assembly
        </div>
      </aside>
    </main>
  );
}
