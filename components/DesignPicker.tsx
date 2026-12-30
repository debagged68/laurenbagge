'use client';
import { useState } from 'react';

type Props={initialDesign:string;options:{id:string;label:string}[];label:string;publicUrl?:string};
export function DesignPicker({initialDesign,options,label,publicUrl}:Props){
  const [saved,setSaved]=useState(initialDesign),[selected,setSelected]=useState(initialDesign);
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('');
  const save=async()=>{
    setBusy(true);setError('');setMessage('');
    try{
      const response=await fetch('/api/studio/design',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({designId:selected})});
      const result=await response.json();
      if(!response.ok)throw new Error(result.error||'Unable to save design.');
      setSaved(result.designId);setMessage('Design published. Refresh the public website to see it.');
    }catch(e){setError(e instanceof Error?e.message:'Unable to save design.');}
    finally{setBusy(false);}
  };
  return <section className="studio-panel">
    <h1>Website design</h1>
    <p>Choose the design displayed to all visitors. Page content and navigation remain unchanged.</p>
    <p>Current public design: <strong>{options.find(option=>option.id===saved)?.label}</strong></p>
    <label className="studio-field" htmlFor="site-design">{label}
      <select id="site-design" value={selected} disabled={busy} onChange={event=>{setSelected(event.target.value);setMessage('');setError('');}}>
        {options.map(design=><option key={design.id} value={design.id}>{design.label}</option>)}
      </select>
    </label>
    <div className="studio-actions">
      <button className="studio-primary" type="button" disabled={busy||selected===saved} onClick={save}>{busy?'Publishing…':'Publish design'}</button>
      {publicUrl&&<a href={publicUrl} target="_blank" rel="noreferrer">View public site ↗</a>}
    </div>
    {error&&<p role="alert" className="studio-error">{error}</p>}
    {message&&<p role="status" className="studio-success">{message}</p>}
  </section>;
}
