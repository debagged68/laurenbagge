'use client';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
export function StudioLogin() {
  const [password,setPassword]=useState(''), [busy,setBusy]=useState(false), [error,setError]=useState('');
  const router=useRouter();
  async function login(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError('');
    try {
      const r=await fetch('/api/studio/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password})});
      const data=await r.json();
      if(!r.ok) throw new Error(data.error);
      setPassword(''); router.refresh();
    } catch(e) {setError(e instanceof Error ? e.message : 'Sign-in failed.');} finally {setBusy(false);}
  }
  return <form className="studio-login" onSubmit={login}><h1>Lauren Bagge</h1><p>Content manager</p>
    <label>Owner password<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} /></label>
    <button className="studio-primary" disabled={busy}>{busy?'Signing in…':'Sign in'}</button>{error&&<p role="alert" className="studio-error">{error}</p>}
  </form>;
}
export function StudioLogout(){
  const router=useRouter();const[busy,setBusy]=useState(false);const[error,setError]=useState('');
  return <><button className="studio-secondary" disabled={busy} onClick={async()=>{setBusy(true);try{const r=await fetch('/api/studio/logout',{method:'POST'});if(!r.ok)throw new Error();router.refresh();}catch{setError('Could not sign out.');}finally{setBusy(false);}}}>{busy?'Signing out…':'Sign out'}</button>{error&&<span role="alert">{error}</span>}</>;
}
