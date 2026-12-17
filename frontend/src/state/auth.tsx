import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '../api/client'; import type { User } from '../types';
type Auth = { user:User|null; loading:boolean; setUser:(user:User|null)=>void; logout:()=>Promise<void> };
const Context = createContext<Auth | null>(null);
export function AuthProvider({children}:{children:ReactNode}) { const [user,setUser] = useState<User|null>(null); const [loading,setLoading] = useState(true); useEffect(() => { api<User>('/auth/me').then(setUser).catch(() => setUser(null)).finally(() => setLoading(false)); },[]); async function logout() { await api('/auth/logout',{method:'POST'}); setUser(null); } return <Context.Provider value={{user,loading,setUser,logout}}>{children}</Context.Provider>; }
export function useAuth() { const value=useContext(Context); if (!value) throw new Error('Missing AuthProvider'); return value; }
