'use client';
import { useState, type ReactNode } from 'react';
import { eventPhoto, suggestedVenuePhoto } from '../../lib/venue-photos';
import { pages, type Block, type Photo } from '../../content/site';
import { canPublish, contentPhotos, MEDIA_LIMIT, mediaPhotos, type ContentRecord, type EditableContent, type HomeContent, type PageContent, type LinkItem } from '../../lib/cms/model';

type FieldProps={label:string;value:string;onChange:(v:string)=>void;long?:boolean;placeholder?:string;type?:string};
function Field({label,value,onChange,long,placeholder,type='text'}:FieldProps) {
  return <label className="studio-field">{label}{long?<textarea rows={5} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/>:<input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/>}</label>;
}
function Section({title,children}:{title:string;children:ReactNode}) {return <section className="studio-panel"><h2>{title}</h2>{children}</section>;}
const MAX_ORIGINAL_BYTES = 10 * 1024 * 1024;
// Leave headroom for multipart headers and managed hosting request limits.
const MAX_UPLOAD_BYTES = 900 * 1024;
const MAX_PHOTO_EDGE = 2500;
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

async function preparePhoto(file: File): Promise<Blob> {
  if (!PHOTO_TYPES.includes(file.type)) throw new Error('Choose a JPEG, PNG or WebP photograph.');
  if (!file.size || file.size > MAX_ORIGINAL_BYTES) throw new Error('Choose a photograph up to 10 MB.');
  const url = URL.createObjectURL(file);
  const image = new Image();
  try {
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('This photograph could not be opened. Try another JPEG, PNG or WebP file.'));
      image.src = url;
    });
    const { naturalWidth: width, naturalHeight: height } = image;
    if (!width || !height) throw new Error('This photograph has invalid dimensions.');
    if (file.size <= MAX_UPLOAD_BYTES && Math.max(width, height) <= MAX_PHOTO_EDGE) return file;
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Your browser could not prepare the photograph. Try a different browser.');
    const initialScale = Math.min(1, MAX_PHOTO_EDGE / Math.max(width, height));
    // Prefer high-quality encoding; reduce dimensions only when necessary.
    for (let attempt = 0; attempt < 7; attempt++) {
      const scale = initialScale * Math.pow(0.82, attempt);
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = 'high';
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.93, 0.88, 0.82, 0.76]) {
        const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', quality));
        if (blob && PHOTO_TYPES.includes(blob.type) && blob.size > 0 && blob.size <= MAX_UPLOAD_BYTES) return blob;
      }
    }
    throw new Error('This photograph could not be reduced enough for upload. Try a smaller image.');
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function uploadResponse(response: Response): Promise<Photo> {
  const body = await response.text();
  let data: Partial<Photo> & {error?: string} | null = null;
  try { data = body ? JSON.parse(body) : null; } catch { /* a hosting error may not contain JSON */ }
  if (!response.ok) {
    if (response.status === 413) throw new Error('The upload was too large for the hosting service. Try again with a smaller image.');
    if (response.status === 401 || response.status === 403) throw new Error('Upload not authorised. Sign in again and retry.');
    throw new Error(data?.error || ('Upload failed (HTTP ' + response.status + '). Please try again.'));
  }
  if (!data || typeof data.src !== 'string' || !data.src.startsWith('/api/media/') || typeof data.width !== 'number' || typeof data.height !== 'number' || data.width <= 0 || data.height <= 0) {
    throw new Error('The server did not confirm the upload. Please try again.');
  }
  return data as Photo;
}

function PhotoEditor({value,onChange,title,caption=false}:{value:Photo|null;onChange:(p:Photo|null)=>void;title:string;caption?:boolean}) {
  const [busy,setBusy]=useState(false),[error,setError]=useState(''),[status,setStatus]=useState('');
  const update=(field:Partial<Photo>)=>value&&onChange({...value,...field});
  return <div className="studio-photo"><h3>{title}</h3>
    {value&&<div className="studio-photo-grid"><img src={value.src} alt={value.alt||'Image preview'}/><div>
      <Field label="Alternative text" value={value.alt} onChange={alt=>update({alt})}/>
      <Field label="Subject title (optional)" value={value.subjectTitle??''} onChange={subjectTitle=>update({subjectTitle})}/>
      <Field label="Photographer credit / rights statement" value={value.credit??''} onChange={credit=>update({credit})}/>
      {caption&&<Field label="Photo description / caption" long value={value.caption??''} onChange={caption=>update({caption})}/>}
      <Field label="Source link (optional)" value={value.sourceUrl??''} onChange={sourceUrl=>update({sourceUrl})}/>
      <Field label="Source label (optional)" value={value.sourceLabel??''} onChange={sourceLabel=>update({sourceLabel})}/>
      <Field label="Licence link (optional)" value={value.licenseUrl??''} onChange={licenseUrl=>update({licenseUrl})}/>
      <Field label="Licence label (optional)" value={value.licenseLabel??''} onChange={licenseLabel=>update({licenseLabel})}/>
      <label className="studio-check"><input type="checkbox" checked={!value.reviewOnly} onChange={e=>update({reviewOnly:!e.target.checked})}/> I have approval to publish this image and its credit.</label>
      <button type="button" className="studio-danger" onClick={()=>onChange(null)}>Remove photo</button>
    </div></div>}
    <label className="studio-field">{value?'Replace image (JPG, PNG or WebP, up to 10 MB)':'Upload image (JPG, PNG or WebP, up to 10 MB)'}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={async e=>{
      const file=e.target.files?.[0];if(!file)return;e.target.value='';setError('');setStatus('Preparing photograph…');setBusy(true);
      try{
        const photo=await preparePhoto(file);
        setStatus('Uploading photograph…');
        const form=new FormData();
        form.append('photo',photo,photo.type==='image/png'?'photo.png':photo.type==='image/jpeg'?'photo.jpg':'photo.webp');
        const result=await uploadResponse(await fetch('/api/studio/upload',{method:'POST',body:form}));
        onChange(value?{...result,subjectTitle:value.subjectTitle,caption:value.caption}:result);
        setStatus('Photograph uploaded. Add its credit and approval, then publish the page.');
      }catch(e){setStatus('');setError(e instanceof Error?e.message:'Upload failed. Please try again.');}
      finally{setBusy(false);}
    }}/></label>{status&&<p role="status" aria-live="polite">{status}</p>}{error&&<p role="alert" className="studio-error">{error}</p>}
  </div>;
}
function LinksEditor({items,onChange,description=false}:{items:{label:string;url:string;description?:string}[];onChange:(items:{label:string;url:string;description?:string}[])=>void;description?:boolean}){
  const edit=(i:number,next:Partial<{label:string;url:string;description:string}>)=>onChange(items.map((x,j)=>i===j?{...x,...next}:x));
  return <>{items.map((item,i)=><div className="studio-repeat" key={i}>
    <Field label="Link label" value={item.label} onChange={label=>edit(i,{label})}/>
    <Field label="Destination URL or mailto: address" value={item.url} onChange={url=>edit(i,{url})} placeholder="https://…"/>
    {description&&<Field label="Description" value={item.description??''} onChange={description=>edit(i,{description})}/>}
    <button type="button" className="studio-danger" onClick={()=>onChange(items.filter((_,j)=>i!==j))}>Remove link</button>
  </div>)}<button type="button" className="studio-secondary" onClick={()=>onChange([...items,{label:'',url:''}])}>+ Add link</button></>;
}
function BlockEditor({block,onChange}:{block:Block;onChange:(b:Block)=>void}){
  switch(block.type){
    case 'text':return <><Field label="Heading (optional)" value={block.heading??''} onChange={heading=>onChange({...block,heading})}/><Field label="Paragraphs (blank line separates paragraphs)" long value={block.paragraphs.join('\n\n')} onChange={value=>onChange({...block,paragraphs:value.split('\n\n')})}/></>;
    case 'quote':return <><Field label="Verified quotation" long value={block.quote} onChange={quote=>onChange({...block,quote})}/><Field label="Attribution" value={block.attribution} onChange={attribution=>onChange({...block,attribution})}/><Field label="Source URL" value={block.url??''} onChange={url=>onChange({...block,url})}/></>;
    case 'links':return <><Field label="Heading" value={block.heading??''} onChange={heading=>onChange({...block,heading})}/><LinksEditor items={block.items} description onChange={items=>onChange({...block,items})}/></>;
    case 'photo':return <><PhotoEditor title="Photo" value={block.image.src?block.image:null} onChange={image=>onChange({...block,image:image??{src:'',alt:'',width:1,height:1,reviewOnly:true}})}/><Field label="Caption" value={block.caption??''} onChange={caption=>onChange({...block,caption})}/></>;
    case 'gallery':return <>{block.images.map((p,i)=><PhotoEditor key={i} title={'Gallery image '+(i+1)} value={p} onChange={image=>onChange({...block,images:image?block.images.map((x,j)=>i===j?image:x):block.images.filter((_,j)=>j!==i)})}/>)}<PhotoEditor title="Add gallery image" value={null} onChange={image=>image&&onChange({...block,images:[...block.images,image]})}/></>;
    case 'events':return <><Field label="Heading" value={block.heading??''} onChange={heading=>onChange({...block,heading})}/>{block.items.map((item,i)=><div className="studio-repeat" key={i}>
      {(['title','date','dateLabel','endDate','startTime','endTime','venue','location','role','description','url'] as const).map(key=><Field key={key} label={{title:'Event title',date:'Date',dateLabel:'Display date',endDate:'End date (optional)',startTime:'Start time (optional)',endTime:'End time (optional)',description:'Event details (optional)',venue:'Venue',location:'Location',role:'Role',url:'Booking or information URL'}[key]} type={key==='date'||key==='endDate'?'date':key==='startTime'||key==='endTime'?'time':'text'} long={key==='description'} value={item[key]??''} onChange={value=>onChange({...block,items:block.items.map((x,j)=>j===i?{...x,[key]:value}:x)})}/>)}
      <button type="button" className="studio-danger" onClick={()=>onChange({...block,items:block.items.filter((_,j)=>i!==j)})}>Remove event</button>
      {!item.image&&item.useVenuePhoto!==false&&suggestedVenuePhoto(item)&&<p>Verified Wikimedia venue or company photograph — automatically shown unless replaced or removed.</p>}
      <PhotoEditor title="Event photograph" value={eventPhoto(item)??null} onChange={image=>onChange({...block,items:block.items.map((x,j)=>j===i?{...x,image:image??undefined,useVenuePhoto:image?undefined:false}:x)})}/>
      {item.useVenuePhoto===false&&!item.image&&suggestedVenuePhoto(item)&&<button type="button" className="studio-secondary" onClick={()=>onChange({...block,items:block.items.map((x,j)=>j===i?{...x,useVenuePhoto:undefined}:x)})}>Restore Wikimedia photograph</button>}
    </div>)}<button type="button" className="studio-secondary" disabled={block.items.length>=50} onClick={()=>onChange({...block,items:[...block.items,{title:'',date:'',dateLabel:'',venue:'',location:''}]})}>+ Add engagement</button></>;
  }
}
const newBlock=(type:Block['type']):Block=>{
  switch(type){
    case 'text':return {type,heading:'',paragraphs:['']};
    case 'quote':return {type,quote:'',attribution:''};
    case 'links':return {type,heading:'',items:[]};
    case 'photo':return {type,image:{src:'',alt:'',width:1,height:1,reviewOnly:true}};
    case 'gallery':return {type,images:[]};
    case 'events':return {type,heading:'',items:[]};
  }
};
const blockLabels:Record<Block['type'],string>={text:'Text',quote:'Review / quote',links:'Links / media',photo:'Photo',gallery:'Photo gallery',events:'Engagements'};
function PageEditor({value,onChange,pageKey,availablePhotos}:{value:PageContent;onChange:(v:PageContent)=>void;pageKey:string;availablePhotos:Photo[]}){
  const [type,setType]=useState<Block['type']>('text');
  const setBlocks=(blocks:Block[])=>onChange({...value,blocks});
  const layout=pages.find(p=>p.slug===pageKey)?.layout;
  const media=layout==='mediaCarousel', schedule=layout==='diary', biography=layout==='biography';
  const photos=media?mediaPhotos(value):[];
  const setPhotos=(images:Photo[])=>onChange({...value,image:null,blocks:[...value.blocks.filter(b=>b.type!=='photo'&&b.type!=='gallery'),...(images.length?[{type:'gallery' as const,images}]:[])]});
  const otherBlocks=value.blocks.map((block,i)=>({block,i})).filter(({block})=>!(media&&(block.type==='photo'||block.type==='gallery'))&&!(schedule&&block.type==='events'));
  const eventBlocks=value.blocks.map((block,i)=>({block,i})).filter(({block})=>block.type==='events');
  const availableTypes=Object.entries(blockLabels).filter(([id])=>!(media&&['photo','gallery','events'].includes(id))&&!(schedule&&id==='events'));

  function move(i:number,d:number){const copy=[...value.blocks];[copy[i],copy[i+d]]=[copy[i+d],copy[i]];setBlocks(copy);}
  return <>
    <Section title="Page introduction"><Field label="Search description" value={value.description} onChange={description=>onChange({...value,description})}/>{(biography||media)&&<Field label={biography?'Bio subheading (optional)':'Media subheading (optional)'} value={value.subtitle??pages.find(p=>p.slug===pageKey)?.subtitle??''} onChange={subtitle=>onChange({...value,subtitle})}/>}<Field label="Introduction" long value={value.intro} onChange={intro=>onChange({...value,intro})}/>{!media&&<PhotoEditor title={biography?'Biography photo (beside the text)':'Page header photo'} value={value.image} onChange={image=>onChange({...value,image})}/>}
    {biography&&<label className="studio-field">Choose an existing CMS photograph<select value="" onChange={e=>{const chosen=availablePhotos[Number(e.target.value)];if(e.target.value!==''&&chosen)onChange({...value,image:{...chosen}});}}><option value="">Choose an existing photo…</option>{availablePhotos.map((p,i)=><option key={p.src} value={i}>{p.alt||p.src.split('/').pop()}</option>)}</select></label>}</Section>
    {media&&<Section title={`Media carousel — ${photos.length} of ${MEDIA_LIMIT} photos`}><p>Upload, title, credit, caption and arrange the photographs. Only published photos appear on the public site.</p>{photos.map((photo,i)=><div className="studio-repeat" key={i}><div className="studio-actions"><button type="button" className="studio-secondary" disabled={i===0} onClick={()=>{const next=[...photos];[next[i-1],next[i]]=[next[i],next[i-1]];setPhotos(next);}}>↑ Move earlier</button><button type="button" className="studio-secondary" disabled={i===photos.length-1} onClick={()=>{const next=[...photos];[next[i],next[i+1]]=[next[i+1],next[i]];setPhotos(next);}}>↓ Move later</button></div><PhotoEditor title={`Photo ${i+1}`} value={photo} caption onChange={p=>setPhotos(p?photos.map((x,j)=>j===i?p:x):photos.filter((_,j)=>i!==j))}/></div>)}{photos.length<MEDIA_LIMIT&&<PhotoEditor title="Add a photograph" value={null} onChange={p=>p&&setPhotos([...photos,p])}/>}</Section>}
    {schedule&&<Section title="Schedule engagements">{eventBlocks.map(({block,i})=><BlockEditor key={i} block={block} onChange={b=>setBlocks(value.blocks.map((x,j)=>j===i?b:x))}/>)}{eventBlocks.length===0&&<button type="button" className="studio-secondary" onClick={()=>setBlocks([...value.blocks,{type:"events",items:[{title:"",date:"",dateLabel:"",venue:"",location:""}]}])}>+ Add engagement</button>}</Section>}
    <Section title="Page content">{otherBlocks.map(({block,i})=><div className="studio-block" key={i}>
      <div className="studio-block-head"><strong>{blockLabels[block.type]}</strong><div className="studio-actions"><button type="button" className="studio-secondary" disabled={!i} aria-label="Move block up" onClick={()=>move(i,-1)}>↑</button><button type="button" className="studio-secondary" disabled={i===value.blocks.length-1} aria-label="Move block down" onClick={()=>move(i,1)}>↓</button><button type="button" className="studio-danger" onClick={()=>setBlocks(value.blocks.filter((_,j)=>i!==j))}>Remove</button></div></div>
      <BlockEditor block={block} onChange={b=>setBlocks(value.blocks.map((x,j)=>i===j?b:x))}/>
    </div>)}
    <div className="studio-actions"><label>Content type <select value={type} onChange={e=>setType(e.target.value as Block['type'])}>{availableTypes.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label><button type="button" className="studio-secondary" onClick={()=>setBlocks([...value.blocks,newBlock(type)])}>+ Add content</button></div></Section>
  </>;
}
function HomeEditor({value,onChange,availablePhotos}:{value:HomeContent;onChange:(v:HomeContent)=>void;availablePhotos:Photo[]}){
  return <>
    <Section title="Homepage copy"><Field label="Search description" value={value.description} onChange={description=>onChange({...value,description})}/><Field label="Introduction" long value={value.homeIntro} onChange={homeIntro=>onChange({...value,homeIntro})}/></Section>
    <Section title="Photography"><PhotoEditor title="Main portrait" value={value.hero} onChange={hero=>onChange({...value,hero})}/><div className="studio-repeat"><PhotoEditor title="Biography preview photo (beside introduction)" value={value.biographyPhoto??null} onChange={biographyPhoto=>onChange({...value,biographyPhoto})}/><label className="studio-field">Choose an existing CMS photograph<select value="" onChange={e=>{const chosen=availablePhotos[Number(e.target.value)];if(e.target.value!==''&&chosen)onChange({...value,biographyPhoto:{...chosen}});}}><option value="">Choose an existing photo…</option>{availablePhotos.map((p,i)=><option key={p.src} value={i}>{p.alt||p.src.split('/').pop()}</option>)}</select></label><div className="studio-actions"><button type="button" className="studio-secondary" onClick={()=>onChange({...value,biographyPhoto:undefined})}>Use automatic photo from Photos</button><button type="button" className="studio-secondary" onClick={()=>onChange({...value,biographyPhoto:null})}>Show no photo</button></div><p>{value.biographyPhoto===undefined?'Using the automatic photo from Photos.':value.biographyPhoto===null?'No biography preview photo selected.':'Selected photo will appear next to the homepage introduction after publishing.'}</p></div><PhotoEditor title="Social sharing image" value={value.socialImage} onChange={socialImage=>onChange({...value,socialImage})}/></Section>
    <Section title="Contact actions"><Field label="Professional email address displayed on Contact" value={value.contactEmail??""} onChange={contactEmail=>onChange({...value,contactEmail})}/><p>The form notification email is configured in AWS. If this address changes, update the notification subscription as well.</p><p>Add professional email, WhatsApp and social destinations. These links appear on the home page, Contact page and footer. Only add contact details approved for public use.</p><LinksEditor items={value.contactLinks} onChange={items=>onChange({...value,contactLinks:items as LinkItem[]})}/></Section>
    <Section title="Social profiles"><LinksEditor items={value.links} onChange={items=>onChange({...value,links:items as LinkItem[]})}/></Section>
  </>;
}
export default function ContentEditor({records,labels}:{records:ContentRecord[];labels:Record<string,string>}){
  const [all,setAll]=useState(records),[key,setKey]=useState('home'),[value,setValue]=useState<EditableContent>(structuredClone(records[0].draft)),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState(false);
  const current=all.find(r=>r.key===key)!;
  const dirty=JSON.stringify(value)!==JSON.stringify(current.draft);
  function choose(k:string){if(k===key)return;if(dirty&&!window.confirm('Discard unsaved changes?'))return;setKey(k);setValue(structuredClone(all.find(r=>r.key===k)!.draft));setMessage('');}
  async function save(action:'save'|'publish'|'unpublish'){
    if(action==='publish'&&!window.confirm('Publish this content to the public site now?'))return;
    if(action==='unpublish'&&!window.confirm('Remove this page’s published content? The navigation stays unchanged.'))return;
    setBusy(true);setMessage('');setError(false);
    try{
      const r=await fetch('/api/studio/content',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key,version:current.version,action,content:value})});
      const data=await r.json();if(!r.ok)throw new Error(data.error);
      setAll(all.map(x=>x.key===key?data:x));setValue(structuredClone(data.draft));setMessage(action==='publish'?(key==='home'&&!canPublish(data.draft)?'Homepage text published. Unapproved photos remain in draft; existing approved photos are unchanged.':'Published to public site.'):action==='unpublish'?'Published content removed.':'Draft saved privately.');
    }catch(e){setError(true);setMessage(e instanceof Error?e.message:'Save failed.');}finally{setBusy(false);}
  }
  return <div className="studio-editor"><aside className="studio-page-list" aria-label="Pages">
    {all.map(r=><button type="button" key={r.key} className={r.key===key?'selected':''} disabled={busy} onClick={()=>choose(r.key)}>{labels[r.key]}<span>{r.publishedAt?(r.updatedAt!==r.publishedAt?'Draft changes':'Published'):r.updatedAt?'Draft changes':r.published?'Initial content':'Draft only'}</span></button>)}
  </aside><div className="studio-edit-body" key={key}>
    <div className="studio-edit-title"><div><h1>{labels[key]}</h1><p>{dirty?'Unsaved changes':current.updatedAt?'Last saved '+new Date(current.updatedAt).toLocaleString('en-GB'):'Initial content'}{current.publishedAt?' · Published '+new Date(current.publishedAt).toLocaleDateString('en-GB'):''}</p></div></div>
    {key==='home'&&<p className="studio-note">Publish updates the homepage text and approved photos. Unapproved photos stay in draft. Save draft does not change the public site.</p>}
    {key==='photos'&&<p>Images in this page’s photo gallery with an Instagram post link also appear in the Instagram carousel across the public site. Publish approved photos to update the carousel.</p>}
    {key==='home'?<HomeEditor value={value as HomeContent} onChange={setValue} availablePhotos={Array.from(new Map(all.flatMap(r=>contentPhotos(r.draft)).filter(p=>p.src).map(p=>[p.src,p])).values())}/>:<PageEditor pageKey={key} value={value as PageContent} onChange={setValue} availablePhotos={Array.from(new Map(all.flatMap(r=>contentPhotos(r.draft)).filter(p=>p.src).map(p=>[p.src,p])).values())}/>}
    <div className="studio-save"><div className="studio-actions"><button disabled={busy} className="studio-secondary" onClick={()=>save('save')}>Save draft</button><button disabled={busy} className="studio-primary" onClick={()=>save('publish')}>Publish</button>{key!=='home'&&current.published&&<button disabled={busy} className="studio-danger" onClick={()=>save('unpublish')}>Unpublish</button>}</div>
      {message&&<p role={error?'alert':'status'} className={error?'studio-error':'studio-success'}>{message}</p>}</div>
  </div></div>;
}

