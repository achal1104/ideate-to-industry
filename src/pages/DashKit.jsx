import {useEffect,useMemo,useState} from 'react'
import {Card,Tag,Note,Table,Md} from '../ui'
import {ask,parseJSON,aiStatus} from '../ai'
import {ctxOf,gen,aiAsk,stateOf} from '../engine'
import {ST} from '../data'
import {extract,fmtL} from '../brief'

let live=null
export const isLive=()=>live||(live=aiStatus().then(x=>x==='live'))
export const uid=()=>Math.random().toString(36).slice(2,9)
export const today=()=>new Date().toISOString().slice(0,10)
export function save(name,text,type='text/plain'){try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();a.remove()}catch{}}
export const csv=(head,rows)=>[head,...rows].map(r=>r.map(c=>'"'+String(c??'').replace(/"/g,'""')+'"').join(',')).join('\n')
export const docMd=d=>`# ${d.title}\n\n${d.intro||''}\n\n`+d.blocks.map(b=>`## ${b.h}\n\n`+(b.table?[`| ${b.table.head.join(' | ')} |`,`|${b.table.head.map(()=>'---').join('|')}|`,...b.table.rows.map(r=>`| ${r.join(' | ')} |`)].join('\n'):b.list?b.list.map(x=>'- '+x).join('\n'):b.text||'')).join('\n\n')+(d.assumptions?.length?'\n\n## Assumptions\n\n'+d.assumptions.map(x=>'- '+x).join('\n'):'')
export const slugf=t=>String(t).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')

export function Copy({text,label='Copy'}){
  const [ok,setOk]=useState(false)
  return <button className="b s" onClick={async()=>{try{await navigator.clipboard.writeText(text);setOk(true);setTimeout(()=>setOk(false),1400)}catch{}}}>{ok?'Copied':label}</button>
}
export const Chips=({s})=>{const c=ctxOf(s);return <div className="kv">{[['Project',c.product||'not set'],['Location',c.city||'not set'],['Budget',c.budget!=null?fmtL(c.budget):'not set'],['Sector',c.k.sn]].map(([a,b])=><span key={a}><small>{a}</small><b>{b}</b></span>)}</div>}

/* Prompt box: the user's instruction drives the page */
export function Prompt({page,placeholder,examples=[],busy,err,onRun,btn='Generate',init=''}){
  const [t,setT]=useState(init)
  return <Card className="wb"><label>Tell the AI what you want on this page<textarea rows={2} value={t} onChange={e=>setT(e.target.value)} placeholder={placeholder} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();!busy&&onRun(t)}}}/></label>
    <div className="row" style={{marginTop:8}}><button className="b" disabled={busy} onClick={()=>onRun(t)}>{busy?'Working…':btn}</button><span className="mu">Enter to run · Shift+Enter for a new line</span></div>
    {examples.length>0&&<div className="chips">{examples.map(x=><button key={x} className="b s" disabled={busy} onClick={()=>{setT(x);onRun(x)}}>{x}</button>)}</div>}
    {err&&<div className="note">{err}</div>}</Card>
}
export function Blocks({d}){
  return <>{d.blocks.map((b,i)=><Card key={i}><b>{b.h}</b>{b.table&&<Table head={b.table.head} rows={b.table.rows.map(r=>r.map(x=>String(x??'')))}/>}{b.list&&<ul className="bl">{b.list.map((x,j)=><li key={j}>{String(x)}</li>)}</ul>}{b.text&&<p className="pre">{b.text}</p>}</Card>)}</>
}
/* generate (built-in engine, or live AI if the server is up) and store the document in the project */
export function useDoc(page,s,patch){
  const [busy,setBusy]=useState(false),[err,setErr]=useState('')
  const run=async(prompt='')=>{
    prompt=(prompt||'').trim();setErr('');setBusy(true)
    let idea=s.idea;const b=extract([prompt]),c0=ctxOf(s)
    if(prompt&&b.product&&(!idea||/^(i want|i wish|i would|start|make|manufactur|new idea|switch|let'?s|build)/i.test(prompt)))idea=`${b.product}${b.city?' in '+b.city:''}${b.budget!=null?', '+fmtL(b.budget):''}`
    else if(!idea&&prompt)idea=prompt.slice(0,90)
    const c=ctxOf({...s,idea},prompt);let doc,src='Built-in estimate'
    try{if(idea&&await isLive()){doc=parseJSON(await ask(aiAsk(page,c),idea));if(!doc.blocks?.length)throw new Error('empty');doc.blocks=doc.blocks.filter(x=>x&&x.h);src='Live AI';doc.for=c.product}}
    catch(e){doc=null;if(idea&&await isLive())setErr('Live AI did not answer ('+(e.message||'error')+'). Showing the built-in estimate instead.')}
    if(!doc)doc=gen(page,c)
    patch(o=>({idea,pg:{...o.pg,[page]:{prompt,doc,src,idea:c.product,at:Date.now()}}}));setBusy(false)}
  useEffect(()=>{if(s.idea&&!s.pg[page])run('')},[])
  return {entry:s.pg[page],run,busy,err}
}
export function Workbench({page,s,patch,go,examples,placeholder,children,after}){
  const {entry,run,busy,err}=useDoc(page,s,patch),d=entry?.doc,c=ctxOf(s),stale=entry&&c.product&&entry.idea!==c.product
  return <><Chips s={s}/>
    <Prompt page={page} placeholder={placeholder} examples={examples} busy={busy} err={err} onRun={run} btn={d?'Regenerate with this prompt':'Generate'}/>
    {!s.idea&&!d&&<Note>Describe your business in the box above (for example “I want to make coconut biscuits in Pune with ₹25 lakh”) and this page will be built for it. You can also use AI Chat.</Note>}
    {stale&&<Note>This page was generated for “{entry.idea}”. Your project is now “{c.product}”. Press Regenerate to update it.</Note>}
    {d&&<><div className="row dh"><div><h2 style={{margin:0}}>{d.title}</h2>{d.intro&&<div className="mu">{d.intro}</div>}</div><div className="row"><Tag c={entry.src==='Live AI'?'k':'w'}>{entry.src}</Tag><Copy text={docMd(d)}/><button className="b s" onClick={()=>save(slugf(page)+'.md',docMd(d),'text/markdown')}>Download .md</button></div></div>
      <Blocks d={d}/>{d.assumptions?.length>0&&<Note>{d.assumptions.join(' · ')}</Note>}</>}
    {children}{after}</>
}

/* ---------- vendor records (suppliers, manufacturers, machinery makers, consultants, buyers) ---------- */
export const KINDS=['Supplier','Manufacturer','Machinery maker','Consultant','Buyer']
export function samplesFor(kind,c){
  const k=c.k,mk=(a,b)=>({id:uid(),kind,name:'Sample '+a+' (not a real company)',product:b,state:c.state||'Maharashtra',contact:'',source:'Sample for testing the workflow',st:0,sample:true,note:'',fu:'',last:'',at:Date.now()})
  if(kind==='Supplier')return k.mats.slice(0,3).map(m=>mk(m.split(' ')[0]+' supplier',m))
  if(kind==='Manufacturer')return [mk('contract manufacturer','Contract manufacturing of '+(c.product||'product')),mk('testing laboratory','Quality and compliance testing')]
  if(kind==='Machinery maker')return k.mach.slice(0,3).map(m=>mk(m.split(' ')[0]+' machine maker',m))
  if(kind==='Consultant')return k.comp.slice(0,3).map(m=>mk(m+' consultant',m))
  return k.buyers.slice(0,3).map(b=>mk(b[0].split(' and ')[0].toLowerCase()+' buyer',b[1]))
}
export function VendorBox({kind,s,patch,go,note}){
  const c=ctxOf(s),[f,setF]=useState({name:'',product:'',state:'',contact:'',source:'',kind:kind||'Supplier'}),[q,setQ]=useState(''),[fs,setFs]=useState(''),[msg,setMsg]=useState('')
  const all=s.vendors||[],rows=all.filter(v=>(!kind||v.kind===kind)&&(!q||(v.name+v.product+v.state).toLowerCase().includes(q.toLowerCase()))&&(fs===''||String(v.st)===fs))
  const up=(id,p)=>patch(o=>({vendors:o.vendors.map(v=>v.id===id?{...v,...p}:v)})),u=k=>e=>setF({...f,[k]:e.target.value})
  const add=()=>{if(f.name.trim().length<2)return setMsg('Enter the company name.');
    const v={id:uid(),kind:f.kind,name:f.name.trim(),product:f.product.trim(),state:f.state.trim()||c.state,contact:f.contact.trim(),source:f.source.trim()||'Added by user',st:f.source.trim()?1:0,note:'',fu:'',last:'',at:Date.now()}
    patch(o=>({vendors:[...o.vendors,v],log:[{id:uid(),t:Date.now(),type:'vendor',text:'Added '+v.kind.toLowerCase()+': '+v.name}, ...o.log].slice(0,200)}));setF({...f,name:'',product:'',contact:'',source:''});setMsg('')}
  const setSt=(v,x)=>{if(x>=2&&!v.contact){setMsg('Add a contact (email, phone or website) for '+v.name+' before marking it “'+ST[x]+'”. Verified statuses need evidence.');return}setMsg('');up(v.id,{st:x})}
  return <Card><b>{kind?kind+' records':'All vendor records'}</b><div className="mu">Add companies you found, with the source. A company stays “AI-discovered” or “Publicly listed” until you hold evidence. Saved in this browser.</div>
    <div className="vf">{!kind&&<select value={f.kind} onChange={u('kind')}>{KINDS.map(x=><option key={x}>{x}</option>)}</select>}<input placeholder="Company name *" value={f.name} onChange={u('name')}/><input placeholder="Product or service" value={f.product} onChange={u('product')}/><input placeholder="State" value={f.state} onChange={u('state')}/><input placeholder="Email, phone or website" value={f.contact} onChange={u('contact')}/><input placeholder="Source (where you found it)" value={f.source} onChange={u('source')}/><button className="b" onClick={add}>Add</button></div>
    {msg&&<div className="note">{msg}</div>}
    <div className="row" style={{margin:'10px 0'}}><input placeholder="Search" value={q} onChange={e=>setQ(e.target.value)}/><select value={fs} onChange={e=>setFs(e.target.value)}><option value="">Any status</option>{ST.map((x,i)=><option key={x} value={i}>{x}</option>)}</select>
      <button className="b s" onClick={()=>patch(o=>({vendors:[...o.vendors,...samplesFor(kind||'Supplier',c)]}))}>Load sample records</button>{rows.some(v=>v.sample)&&<button className="b s" onClick={()=>patch(o=>({vendors:o.vendors.filter(v=>!v.sample)}))}>Remove samples</button>}</div>
    {rows.length>0?<Table head={['Company',...(kind?[]:['Type']),'Product','State','Contact','Source','Status','Use','']} rows={rows.map(v=>[<span>{v.name}{v.sample&&<Tag c="w">Sample</Tag>}</span>,...(kind?[]:[v.kind]),v.product||'—',v.state||'—',v.contact||'—',v.source,<select value={v.st} onChange={e=>setSt(v,+e.target.value)}>{ST.map((x,i)=><option key={x} value={i}>{x}</option>)}</select>,<input type="checkbox" aria-label="Select for procurement" title="Select for procurement" checked={!!s.sel[v.id]} onChange={e=>patch(o=>({sel:{...o.sel,[v.id]:e.target.checked}}))}/>,<button className="b s" onClick={()=>patch(o=>({vendors:o.vendors.filter(x=>x.id!==v.id)}))}>Remove</button>])}/>:<div className="mu" style={{padding:'10px 0'}}>No records yet. Add a company above, or load sample records to try the workflow.</div>}
    <div className="row"><button className="b s" onClick={()=>go('Procurement Agent')}>Go to Procurement Agent ({Object.entries(s.sel).filter(([k,v])=>v&&all.some(x=>x.id===k)).length} selected)</button></div>{note}</Card>
}
