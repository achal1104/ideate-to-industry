import {useEffect,useState} from 'react'
import {Card,Tag,Note,Table,Md} from '../ui'
import {ask,parseJSON} from '../ai'
import {ctxOf,defaultFin,parseFin,calc,N,FIELDS,reportSections,tasksFor,extractQuote,bomOf,outputKg,stateOf} from '../engine'
import {ST,OPP} from '../data'
import {extract,fmtL,topicOf} from '../brief'
import {Prompt,Workbench,VendorBox,Copy,Chips,save,csv,uid,today,isLive,docMd,slugf} from './DashKit.jsx'

const allTasks=(s,c)=>[...tasksFor(c),...(s.tasks||[])]
const pctDone=(s,c)=>{const t=allTasks(s,c);return Math.round(t.filter((_,i)=>s.done[i]).length/t.length*100)}
const addLog=(type,text)=>o=>({log:[{id:uid(),t:Date.now(),type,text},...o.log].slice(0,200)})
const ago=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':new Date(t).toLocaleDateString('en-IN')}
const label=b=>`${b.product}${b.city?' in '+b.city:''}${b.budget!=null?', '+fmtL(b.budget):''}`
const chosenOf=s=>(s.vendors||[]).filter(v=>s.sel[v.id])
// switching idea = switching project: keep a snapshot of the current one and restore the target's snapshot
const sw=(o,lab)=>{const cur=o.idea;let ideas=(o.ideas||[]).map(x=>x.text===cur?{...x,snap:{pg:o.pg,fin:o.fin}}:x)
  if(cur&&!ideas.some(x=>x.text===cur))ideas=[{id:uid(),text:cur,at:Date.now(),snap:{pg:o.pg,fin:o.fin}},...ideas]
  const t=ideas.find(x=>x.text===lab);if(!t)ideas=[{id:uid(),text:lab,at:Date.now()},...ideas]
  return {ideas,idea:lab,pg:t?.snap?.pg||{},fin:t?.snap?.fin||null,msgs:cur===lab?o.msgs:[],...addLog('idea','Project set to: '+lab)(o)}}
const pidea=t=>{const b=extract([t]);return b.product?label(b):t.trim().slice(0,90)}

/* ---------------- Overview ---------------- */
export function Overview({s,patch,go}){
  const c=ctxOf(s),p=pctDone(s,c),[t,setT]=useState(s.idea||''),nv=s.vendors.length,sel=chosenOf(s).length,pages=['Market Research','Suppliers','Manufacturers','Raw Materials','Machinery','Consultants','Buyers & CRM'],tasks=allTasks(s,c)
  const steps=[[!s.idea,'Describe your idea','Tell the AI what you want to build, your budget and city.','AI Chat'],[s.idea&&!s.pg['Market Research'],'Read the market brief','Demand, buyers, competitors and what to verify.','Market Research'],[s.idea&&!s.fin,'Check the financial assumptions','Replace placeholders with your own numbers.','Financials'],[!nv,'Add the vendors you found','Suppliers, machine makers, consultants and buyers.','Suppliers'],[nv>0&&!sel,'Select vendors for an enquiry','Tick vendors and draft the enquiry.','Procurement Agent'],[s.stage>=2&&!s.qs.length,'Paste the vendor replies','Compare quotations side by side.','Quotations'],[p<100,'Continue the roadmap','Next task: '+(tasks.find((_,i)=>!s.done[i])||[''])[0],'Roadmap']].filter(x=>x[0]).slice(0,4)
  return <><Card><label>Your project, in your own words<textarea rows={2} value={t} onChange={e=>setT(e.target.value)} placeholder="e.g. I want to start a coconut biscuit brand in Pune with ₹25 lakh"/></label>
    <div className="row" style={{marginTop:8}}><button className="b" disabled={!t.trim()} onClick={()=>patch(o=>t.trim()===o.idea?{}:sw(o,pidea(t)))}>Save as my project</button><button className="b s" disabled={!t.trim()} onClick={()=>{patch(o=>({...(t.trim()===o.idea?{}:sw(o,pidea(t))),pending:t.trim()}));go('AI Chat')}}>Discuss with the AI consultant</button></div><div className="mu" style={{marginTop:6}}>Every dashboard page is built from this project and from the prompt you type on that page.</div></Card>
    <Chips s={s}/>
    <div className="g"><Card><div className="mu">Roadmap completion</div><div className="big">{p}%</div><div className="bar"><i style={{width:p+'%'}}/></div></Card><Card><div className="mu">Vendors in your list</div><div className="big">{nv}</div><div className="mu">{sel} selected for an enquiry</div></Card><Card><div className="mu">Procurement</div><div className="big">{['Not started','Awaiting approval','Enquiries sent (simulated)'][s.stage]}</div></Card><Card><div className="mu">Quotations compared</div><div className="big">{s.qs.length}</div></Card></div>
    <div className="two" style={{marginTop:14}}><Card><b>Next best steps</b>{steps.length?steps.map(x=><div key={x[1]} className="ns"><div><b>{x[1]}</b><div className="mu">{x[2]}</div></div><button className="b s" onClick={()=>go(x[3])}>Open</button></div>):<div className="mu">Everything on the list is done. Review the report and share it.</div>}</Card>
      <Card><b>Workspace status</b>{[...pages.map(x=>[x,!!s.pg[x]]),['Financials',!!s.fin],['Report',!!s.idea]].map(([n,d])=><div key={n} className="ns"><span>{d?'✓':'○'} {n}</span><button className="b s" onClick={()=>go(n)}>{d?'Open':'Start'}</button></div>)}</Card></div>
    <div className="two"><Card><b>Upcoming milestones</b>{tasks.filter((_,i)=>!s.done[i]).slice(0,5).map(x=><div key={x[0]} className="mu">• {x[0]}</div>)}<br/><button className="b s" onClick={()=>go('Roadmap')}>Open roadmap</button></Card>
      <Card><b>Recent activity</b>{s.log.length?s.log.slice(0,6).map(l=><div key={l.id} className="mu">• {l.text} <small>({ago(l.t)})</small></div>):<div className="mu">Nothing yet. Actions you take appear here.</div>}</Card></div></>
}

/* ---------------- My Ideas ---------------- */
export function MyIdeas({s,patch,go}){
  const scoreOf=x=>{const o=OPP.find(r=>r[0]===topicOf(x));return o?(o.slice(1).reduce((a,b)=>a+b,0)/5).toFixed(1)+' / 5':'—'}
  const [msg,setMsg]=useState(''),ideas=s.ideas||[],cur=s.idea
  const list=ideas.some(i=>i.text===cur)||!cur?ideas:[{id:'cur',text:cur,at:Date.now()},...ideas]
  return <><Prompt page="My Ideas" placeholder="Describe a new idea, e.g. “LED street lights in Nashik with ₹30 lakh”" examples={['Solar junction box components in Pune, ₹45 lakh','Millet snack packs in Nashik with ₹15 lakh','Plastic recycling pellets in Aurangabad']} btn="Add as new idea" onRun={t=>{if(t.trim()){patch(o=>sw(o,pidea(t)));setMsg('Added and opened. All dashboard pages now follow this idea.')}}}/>
    {msg&&<Note>{msg}</Note>}
    <Card><b>Your ideas</b>{list.length?<Table head={['Idea','Sector','Opportunity score (sample)','Status','']} rows={list.map(i=>[i.text,ctxOf({idea:i.text,msgs:[]}).k.sn,scoreOf(i.text),i.text===cur?<Tag c="k">Active</Tag>:<Tag>Saved</Tag>,<div className="row">{i.text!==cur&&<button className="b s" onClick={()=>patch(o=>sw(o,i.text))}>Open</button>}<button className="b s" onClick={()=>go('AI Chat')}>Chat</button>{i.text!==cur&&<button className="b s" onClick={()=>patch(o=>({ideas:o.ideas.filter(x=>x.text!==i.text)}))}>Delete</button>}</div>])}/>:<div className="mu">No idea yet. Type one above.</div>}</Card>
    <Card><b>Ranked opportunities to explore</b><div className="mu">Scores are transparent sample criteria, not profit promises.</div><Table head={['Opportunity','Score','']} rows={OPP.map(o=>[o[0],(o.slice(1).reduce((a,b)=>a+b,0)/5).toFixed(1)+' / 5',<button className="b s" onClick={()=>{patch(o2=>({...sw(o2,o[0]),pending:'Tell me more about '+o[0].toLowerCase()}));go('AI Chat')}}>Explore in chat</button>])}/></Card></>
}

/* ---------------- Workbench pages ---------------- */
export const MarketResearch=p=><Workbench page="Market Research" {...p} placeholder="e.g. Who will buy this in Pune? Compare competitors and pricing. Include export." examples={['Who are my buyers and competitors?','Pricing bands and what to verify','Include export potential','What are the main risks?']}/>
export const Suppliers=p=><Workbench page="Suppliers" {...p} placeholder="e.g. I need packaging suppliers and a flour supplier near Pune" examples={['Raw material suppliers I should contact first','Packaging suppliers near my city','What should I ask a supplier?']} after={<VendorBox kind="Supplier" {...p}/>}/>
export const Manufacturers=p=><Workbench page="Manufacturers" {...p} placeholder="e.g. Should I use a contract manufacturer first? What should I check?" examples={['Compare own vs contract manufacturing','How do I qualify a contract manufacturer?','Which testing labs do I need?']} after={<VendorBox kind="Manufacturer" {...p}/>}/>
export const Machinery=p=><Workbench page="Machinery" {...p} placeholder="e.g. Machine list for 2 tonnes per month, electric only" examples={['Machine list for a small unit','Factory layout and utilities','Manpower for one shift']} after={<VendorBox kind="Machinery maker" {...p}/>}/>
export const Consultants=p=><Workbench page="Consultants" {...p} placeholder="e.g. Which consultants do I need before I order machines?" examples={['Who do I hire first?','Licensing and legal help','Include export-import support']} after={<VendorBox kind="Consultant" {...p}/>}/>
export const Buyers=p=><Workbench page="Buyers & CRM" {...p} placeholder="e.g. Who will buy first: distributors or cafes? Draft an introduction" examples={['Which buyers should I target first?','Draft an introduction message','What proof will buyers ask for?']} after={<VendorBox kind="Buyer" {...p}/>}/>

function Bom({s,patch,go}){
  const c=ctxOf(s),rows=bomOf(c),[kg,setKg]=useState(s.notes.kg||outputKg(c)),[st,setSt]=useState(''),n=rows.filter(r=>s.bomSel[r[0]]).length
  const setK=v=>{setKg(v);patch(o=>({notes:{...o.notes,kg:v}}))}
  const toggle=(m,v)=>patch(o=>({bomSel:{...o.bomSel,[m]:v}}))
  const ai=async()=>{setSt('Working…');try{patch({bomAI:parseJSON(await ask('Return ONLY a JSON array of 8 to 12 objects {"material","application","specification","pct_of_output_estimate"} for the bill of materials. No company names or prices.',s.idea))});setSt('')}catch(e){setSt('Live AI is not connected here. The built-in list above is shown. ('+(e.message||'error')+')')}}
  return <><Card><b>Bill of materials</b><div className="row" style={{margin:'6px 0'}}><label style={{maxWidth:240}}>Monthly output (kg)<input type="number" min="0" value={kg} onChange={e=>setK(+e.target.value||0)}/></label><div className="mu">{c.k.share?'Shares are typical starting assumptions for this product.':'Shares depend on your recipe or design, so quantities are left for you to fill.'}</div></div>
    <Table head={['✓','Material','Application','Share % (est.)','kg / month (est.)','Price and MOQ']} rows={rows.map(([m,a,sh])=>[<input type="checkbox" aria-label={'Select '+m} checked={!!s.bomSel[m]} onChange={e=>toggle(m,e.target.checked)}/>,m,a,sh??'—',sh?Math.round(kg*sh/100).toLocaleString('en-IN'):'—','From supplier quotations'])}/>
    <div className="row"><button className="b" disabled={!n} onClick={()=>{patch(addLog('bom','Procurement list: '+n+' materials'));go('Procurement Agent')}}>Send {n} selected to the procurement list</button><button className="b s" onClick={()=>{const o={};rows.forEach(r=>o[r[0]]=true);patch({bomSel:o})}}>Select all</button></div>
    <Note>Quantities are estimates, not recipe or design specifications. Confirm with your product developer.</Note></Card>
    <Card><b>Live AI bill of materials</b><div className="mu">Needs the AI server. Estimates only; no companies or prices.</div><div className="row" style={{margin:'8px 0'}}><button className="b s" onClick={ai}>{s.bomAI.length?'Regenerate':'Generate with live AI'}</button><span className="mu">{st}</span></div>{s.bomAI.length>0&&<Table head={['Material','Application','Specification','% of output (est.)']} rows={s.bomAI.map(r=>[r.material,r.application,r.specification,String(r.pct_of_output_estimate??'')])}/>}</Card></>
}
export const RawMaterials=p=><Workbench page="Raw Materials" {...p} placeholder="e.g. 4 tonnes output per month, which materials should I buy first?" examples={['What should I confirm with the product developer?','Storage and handling rules','Which materials have the biggest cost share?']} after={<Bom {...p}/>}/>

/* ---------------- Report ---------------- */
export function Report({s,patch,go}){
  const c=ctxOf(s),f=s.fin||defaultFin(c),secs=reportSections(c,f),[busy,setB]=useState(false),[err,setErr]=useState(''),[open,setOpen]=useState(false)
  const md=`# Feasibility report: ${c.product||'project'}\n\n`+secs.map((x,i)=>`## ${i+1}. ${x[0]}\n\n${x[1]}`).join('\n\n')
  const run=async t=>{setB(true);setErr('');t=t.trim();let idea=s.idea;if(!idea&&t)idea=pidea(t);const nf=parseFin(t,f)
    patch(o=>({idea,...(JSON.stringify(nf)!==JSON.stringify(f)?{fin:nf}:{}),...addLog('report','Report refreshed')(o)}))
    try{if(idea&&await isLive())patch({rep:await ask('Write the full feasibility report with the 25 standard sections (overview to implementation timeline). List assumptions first. All figures are estimates. User instruction: '+(t||'none'),idea)})}catch(e){setErr('Live AI did not answer ('+(e.message||'error')+'). The built-in report below is up to date.')}setB(false)}
  return <><Chips s={s}/><Prompt page="Report" placeholder="e.g. Investment ₹30 lakh, MRP 25, volume 50000 per month. Focus on a bank loan." examples={['Investment 30 lakh, MRP 25','Rent 35000, labour 80000','Write for a bank loan application']} busy={busy} err={err} onRun={run} btn="Update report"/>
    {!s.idea&&<Note>Add your idea above or in AI Chat to get a report for your product. The sections below show the structure with placeholders.</Note>}
    <div className="row dh"><div><h2 style={{margin:0}}>Feasibility report: {c.product||'your project'}</h2><div className="mu">25 sections. Numbers come from your Financials page, so editing assumptions there updates this report.</div></div><div className="row"><Tag c="w">Built-in estimate</Tag><button className="b s" onClick={()=>setOpen(!open)}>{open?'Collapse all':'Expand all'}</button><Copy text={md}/><button className="b s" onClick={()=>save('feasibility-report.md',md,'text/markdown')}>Download .md</button><button className="b s" onClick={()=>go('Financials')}>Edit numbers</button></div></div>
    <Card key={String(open)}>{secs.map((x,i)=><details key={x[0]} open={open}><summary>{i+1}. {x[0]}</summary><div style={{marginTop:6}}><Md text={x[1]}/></div></details>)}</Card>
    {s.rep&&<Card><div className="row" style={{justifyContent:'space-between'}}><b>Live AI report</b><Copy text={s.rep}/></div><Md text={s.rep}/></Card>}
    <Note>All figures are estimates based on stated assumptions. Replace them with confirmed quotations before you commit money.</Note></>
}

/* ---------------- Financials ---------------- */
export function Financials({s,patch,go}){
  const c=ctxOf(s),base=defaultFin(c),f=s.fin||base,[sc,setSc]=useState(1),set=(k,v)=>patch({fin:{...f,[k]:v}}),x=calc(f,sc)
  const SC=[['Conservative (70% volume)',.7],['Base',1],['Optimistic (130% volume)',1.3]]
  const bar=(l,v,cl)=><div className="fbr" key={l}><span>{l}</span><div><i className={cl} style={{width:Math.max(0,Math.min(100,v/f.m*100))+'%'}}/></div><b>₹{v.toFixed(2)}</b></div>
  const ret=f.m*f.r/100,dis=(f.m-ret)*f.d/100
  return <><Chips s={s}/><Prompt page="Financials" placeholder="e.g. Volume 50000, MRP 25, variable cost 12, investment ₹30 lakh, rent 30000" examples={['Volume 60000, MRP 22','Investment 40 lakh, rent 35000','Retailer margin 18%, distributor 6%']} onRun={t=>{const nf=parseFin(t,f);patch(o=>({fin:nf,idea:o.idea||(t.trim()?pidea(t):'')}))}} btn="Apply to the model"/>
    <Card><div className="fm">{FIELDS.map(([k,l])=><label key={k}>{l}<input type="number" min="0" value={f[k]} onChange={e=>set(k,+e.target.value||0)}/></label>)}<label>Scenario for the cards<select value={sc} onChange={e=>setSc(+e.target.value)}>{SC.map(([l,v])=><option key={l} value={v}>{l}</option>)}</select></label></div>
      <div className="row" style={{marginTop:10}}><button className="b s" onClick={()=>patch({fin:base})}>Reset to placeholders</button><button className="b s" onClick={()=>go('Report')}>See in report</button>{!s.fin&&<Tag c="w">Placeholder numbers</Tag>}</div></Card>
    {x.con<=0&&<Note>With these numbers the variable cost is higher than what you realise per unit, so every unit loses money. Raise the price or lower the cost (for example “variable cost 600”).</Note>}
    <div className="g">{[['Net realisation / unit','₹'+x.real.toFixed(2)],['Contribution / unit','₹'+x.con.toFixed(2)],['Contribution margin',x.gm.toFixed(0)+'%'],['Fixed costs / month',N(x.fx)],['Break-even units / month',x.be?x.be.toLocaleString('en-IN'):'Not reachable'],['Monthly profit',N(x.pr)],['Payback (months)',x.pay?x.pay.toFixed(1):'n/a']].map(([l,v])=><Card key={l}><div className="mu">{l}</div><div className={'big'+(l==='Monthly profit'&&x.pr<0?' neg':'')}>{v}</div></Card>)}</div>
    <div className="two" style={{marginTop:14}}><Card><b>Where one unit’s price goes (₹ per unit)</b>{bar('MRP',f.m,'a')}{bar('Retailer margin',ret,'w')}{bar('Distributor margin',dis,'w')}{bar('Variable cost',f.c,'r')}{bar('Contribution',Math.max(0,x.con),'g')}</Card>
      <Card><b>Initial investment split (indicative)</b><Table head={['Item','Share','Amount']} rows={[['Machinery',45],['Premises and deposits',10],['Working capital',25],['Licences and legal',5],['Branding and launch',10],['Contingency',5]].map(([a,b])=>[a,b+'%',N(f.i*b/100)])}/></Card></div>
    <Card><b>Scenarios</b><Table head={['','Conservative','Base','Optimistic']} rows={[['Volume / month',v=>Math.round(v.vol).toLocaleString('en-IN')],['Revenue (net)',v=>N(v.rev)],['Variable cost',v=>N(v.vc)],['Fixed costs',v=>N(v.fx)],['Monthly profit',v=>N(v.pr)],['Payback (months)',v=>v.pay?v.pay.toFixed(1):'n/a']].map(([l,fn])=>[l,...SC.map(([,m])=><span className={l==='Monthly profit'&&calc(f,m).pr<0?'neg':''}>{fn(calc(f,m))}</span>)])}/></Card>
    <Card><b>Sensitivity: monthly profit (base volume)</b><div className="mu">How profit moves if price or variable cost changes by 10%.</div><Table head={['Price \\ Cost','Cost −10%','Cost as is','Cost +10%']} rows={[[.9,'Price −10%'],[1,'Price as is'],[1.1,'Price +10%']].map(([pm,l])=>[l,...[.9,1,1.1].map(cm=>{const y=calc({...f,m:f.m*pm,c:f.c*cm});return <span className={y.pr<0?'neg':'pos'}>{N(y.pr)}</span>})])}/></Card>
    <Note>Placeholder assumptions, not forecasts. Replace them with confirmed quotations from the Quotations page.</Note></>
}

/* ---------------- Procurement Agent ---------------- */
const unitOf=u=>(u||'kg').toLowerCase().replace(/^tonnes?$|^tons?$/,'tons').replace(/^(kgs)$/,'kg')
function draftText(c,pr,items){
  const what=pr.item||items.join(', ')||'the items listed below'
  return `Hello, this is an AI assistant writing on behalf of a prospective buyer${c.city?' in '+c.city:''}. We are planning ${c.product||'a new manufacturing business'} and would like a quotation for ${pr.qty?pr.qty+' '+pr.unit+' per month of ':''}${what}. Please share: specifications, price per unit, minimum order quantity, GST details, transport charges, delivery time, payment terms, sample availability, certifications and monthly supply capacity. This is an enquiry only; no order is being placed. Reply STOP to opt out.`
}
export function Procurement({s,patch,go}){
  const c=ctxOf(s),pr=s.proc,setP=p=>patch(o=>({proc:{...o.proc,...p}})),V=s.vendors,chosen=chosenOf(s),items=Object.keys(s.bomSel||{}).filter(k=>s.bomSel[k]),[ok,setOk]=useState(false),[err,setErr]=useState('')
  const text=pr.text||draftText(c,pr,items)
  const parse=t=>{const m=t.match(/(\d[\d,]*)\s*(kgs?|tons?|tonnes?|units?|pcs|pieces|packets|litres?)/i),it=t.match(/(?:quotations?|quote|prices?|rates?)\s+(?:for|of)\s+(?:[\d,]+\s*\w+\s+(?:per month\s+)?(?:of\s+)?)?([a-z][\w \-\/]{2,40}?)(?=\s+(?:per|a|every|monthly)\b|[.,;]|$)/i)
    setP({...(m?{qty:m[1].replace(/,/g,''),unit:unitOf(m[2])}:{}),...(it?{item:it[1].trim()}:{}),text:''})}
  const days=parseInt(pr.fu)||3,addDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)}
  const approve=()=>{if(!ok)return setErr('Tick the approval box first. Nothing is sent without it.');setErr('')
    patch(o=>({stage:2,vendors:o.vendors.map(v=>o.sel[v.id]?{...v,st:Math.max(v.st,3),last:today(),fu:addDays(days)}:v),log:[...chosen.map(v=>({id:uid(),t:Date.now(),type:'comm',text:`Enquiry (${pr.ch}) to ${v.name}: simulated, nothing was sent from this app`})),...o.log].slice(0,200)}))}
  const mail=v=>/@/.test(v.contact)?`mailto:${v.contact.trim()}?subject=${encodeURIComponent('Quotation enquiry'+(c.product?' - '+c.product:''))}&body=${encodeURIComponent(text)}`:null
  const wa=v=>{const d=(v.contact||'').replace(/\D/g,'');return d.length>=10?`https://wa.me/${d.length===10?'91'+d:d}?text=${encodeURIComponent(text)}`:null}
  return <><Chips s={s}/><Prompt page="Procurement Agent" placeholder="e.g. Contact my selected suppliers and ask for quotations for 2,000 kg desiccated coconut per month" examples={['Ask for quotations for 2,000 kg flour per month','Request price for 500 kg packaging film','Ask for machine quotations for a 100 kg/hour line']} btn="Prepare the enquiry" onRun={parse}/>
    <Card><b>1. What you are asking for</b><div className="fm"><label>Item<input value={pr.item||''} onChange={e=>setP({item:e.target.value,text:''})} placeholder={items.length?items.join(', '):'e.g. desiccated coconut'}/></label><label>Quantity per month<input type="number" min="0" value={pr.qty} onChange={e=>setP({qty:e.target.value,text:''})}/></label><label>Unit<select value={pr.unit} onChange={e=>setP({unit:e.target.value,text:''})}>{['kg','tons','units','litres','packets','pieces'].map(x=><option key={x}>{x}</option>)}</select></label></div>
      {items.length>0&&<div className="chips" style={{marginTop:8}}><span className="mu">From your BOM list:</span>{items.map(i=><Tag key={i}>{i}</Tag>)}</div>}{!items.length&&<div className="mu" style={{marginTop:6}}>You can also build a list from Raw Materials.</div>}</Card>
    <Card><b>2. Vendors to contact</b>{V.length?<Table head={['','Company','Type','Product','Contact','Status']} rows={V.map(v=>[<input type="checkbox" aria-label={'Select '+v.name} checked={!!s.sel[v.id]} onChange={e=>patch(o=>({sel:{...o.sel,[v.id]:e.target.checked}}))}/>,<span>{v.name}{v.sample&&<Tag c="w">Sample</Tag>}</span>,v.kind,v.product||'—',v.contact||'—',<Tag c="w">{ST[v.st]}</Tag>])}/>:<div className="mu" style={{padding:'8px 0'}}>No vendors yet. Add the companies you found in Suppliers, Manufacturers or Machinery, or load sample records to try the flow.</div>}
      <div className="row"><button className="b s" onClick={()=>go('Suppliers')}>Add suppliers</button><button className="b s" onClick={()=>go('My Vendors')}>Open My Vendors</button></div></Card>
    <Card><b>3. Enquiry draft</b><div className="mu">Written as an AI assistant. You can edit it.</div><textarea rows={7} value={text} onChange={e=>setP({text:e.target.value})} style={{marginTop:8}}/>
      <div className="fm"><label>Channel<select value={pr.ch} onChange={e=>setP({ch:e.target.value})}>{['Email','WhatsApp Business','Phone call script','Supplier enquiry form'].map(x=><option key={x}>{x}</option>)}</select></label><label>Follow up if no reply<select value={pr.fu} onChange={e=>setP({fu:e.target.value})}>{['3 days','5 days','7 days'].map(x=><option key={x}>{x}</option>)}</select></label></div>
      <div className="row" style={{marginTop:8}}><Copy text={text} label="Copy enquiry"/><button className="b s" onClick={()=>setP({text:''})}>Reset draft</button></div></Card>
    <Card><b>4. You authorise</b><div className="mu">The AI cannot order, accept commitments or pay. It only prepares enquiries you approve.</div>
      <label className="ck2"><input type="checkbox" checked={ok} onChange={e=>setOk(e.target.checked)}/> I have reviewed the enquiry and approve contacting {chosen.length} vendor{chosen.length===1?'':'s'} via {pr.ch}.</label>
      <div className="row" style={{marginTop:8}}><button className="b" disabled={!chosen.length||!text.trim()} onClick={()=>{setErr('');patch({stage:1})}}>Review {chosen.length} vendors</button>{s.stage>=1&&<button className="b" disabled={!chosen.length} onClick={approve}>Approve and log the send (simulated)</button>}</div>
      {err&&<div className="note">{err}</div>}
      <div className="log" style={{marginTop:8}}>{s.stage>=1&&<div>Draft ready for {chosen.length} vendors. Awaiting your approval.</div>}{s.stage>=2&&<><div>Logged as simulated. This app does not send messages by itself.</div><div>Follow-ups set for {pr.fu} after each contact (see Vendor CRM).</div><div>Paste replies in Quotations.</div></>}</div>
      {s.stage>=1&&chosen.length>0&&<><b style={{display:'block',marginTop:10}}>Send it yourself, from your own accounts</b><Table head={['Vendor','Open']} rows={chosen.map(v=>[v.name,<div className="row">{mail(v)&&<a className="b s" style={{padding:'6px 12px',borderRadius:10}} href={mail(v)}>Email draft</a>}{wa(v)&&<a className="b s" style={{padding:'6px 12px',borderRadius:10}} href={wa(v)} target="_blank" rel="noreferrer">WhatsApp</a>}{!mail(v)&&!wa(v)&&<span className="mu">Add an email or phone number in My Vendors</span>}</div>])}/></>}</Card></>
}

/* ---------------- Quotations ---------------- */
const QF=[['Price / unit','price_per_kg'],['MOQ','moq'],['GST','gst'],['Transport','transport'],['Delivery time','delivery_time'],['Payment terms','payment_terms'],['Samples','samples'],['Certifications','certifications'],['Capacity','capacity']]
export function Quotations({s,patch,go}){
  const [v,setV]=useState(''),[t,setT]=useState(''),[st,setSt]=useState(''),[d,setD]=useState(null),[src,setSrc]=useState('')
  const num=q=>{const m=String(q.f.price_per_kg).match(/(\d[\d,.]*)/);return m?parseFloat(m[1].replace(/,/g,'')):null},prices=s.qs.map(num).filter(x=>x!=null),best=prices.length>1?Math.min(...prices):null
  const extractIt=async()=>{setSt('Working…');let f,from='Built-in reader';try{if(await isLive()){f=parseJSON(await ask('Extract from the vendor message below a JSON object with keys price_per_kg, moq, gst, transport, delivery_time, payment_terms, samples, certifications, capacity. Use "Not stated" when absent. Do not infer. Return ONLY JSON.\n\nVendor message:\n'+t,s.idea||'quotation'));from='Live AI'}}catch{f=null}
    if(!f)f=extractQuote(t);setD(f);setSrc(from);setSt('')}
  const add=()=>{patch(o=>({qs:[...o.qs,{v:v.trim(),f:d,at:Date.now()}],vendors:o.vendors.map(x=>x.name.toLowerCase()===v.trim().toLowerCase()?{...x,st:5}:x),...addLog('quote','Quotation added: '+v.trim())(o)}));setV('');setT('');setD(null)}
  return <><Chips s={s}/><Card><Note>Paste a real vendor reply. Only what the vendor wrote is extracted. Check each field against the original before you add it. The AI never orders, commits or pays.</Note>
    <div className="fm"><label>Vendor<input list="vlist" value={v} onChange={e=>setV(e.target.value)} placeholder="Vendor name"/><datalist id="vlist">{s.vendors.map(x=><option key={x.id} value={x.name}/>)}</datalist></label></div>
    <label style={{marginTop:8}}>Vendor email or WhatsApp reply<textarea rows={5} value={t} onChange={e=>setT(e.target.value)} placeholder="Paste the vendor’s reply here"/></label>
    <div className="row" style={{marginTop:8}}><button className="b" disabled={!!st||!v.trim()||!t.trim()} onClick={extractIt}>Extract quotation</button><span className="mu">{st}</span></div>
    {d&&<div style={{marginTop:12}}><b>Check and correct ({src})</b><div className="fm">{QF.map(([l,k])=><label key={k}>{l}<input value={d[k]??''} onChange={e=>setD({...d,[k]:e.target.value})}/></label>)}</div><div className="row" style={{marginTop:8}}><button className="b" onClick={add}>Add to comparison</button><button className="b s" onClick={()=>setD(null)}>Discard</button></div></div>}</Card>
    {s.qs.length>0?<Card><div className="row" style={{justifyContent:'space-between'}}><b>Confirmed from vendor replies you pasted</b><button className="b s" onClick={()=>save('quotation-comparison.csv',csv(['Parameter',...s.qs.map(q=>q.v)],QF.map(([l,k])=>[l,...s.qs.map(q=>q.f[k]||'Not stated')])),'text/csv')}>Download CSV</button></div>
      <Table head={['Parameter',...s.qs.map((q,i)=>q.v)]} rows={[...QF.map(([l,k])=>[l,...s.qs.map(q=><span className={k==='price_per_kg'&&best!=null&&num(q)===best?'pos':''}>{String(q.f[k]||'Not stated')}{k==='price_per_kg'&&best!=null&&num(q)===best?' ✓ lowest':''}</span>)]),['',...s.qs.map((q,i)=><button className="b s" onClick={()=>patch(o=>({qs:o.qs.filter((_,j)=>j!==i)}))}>Remove</button>)]]}/>
      <div className="mu">Lowest price is not always best: compare MOQ, GST, transport, delivery and payment terms.</div></Card>:<Card><div className="mu">No quotations yet. Paste a vendor reply above.</div></Card>}</>
}

/* ---------------- Vendors and CRM ---------------- */
export function MyVendors(p){
  const {s}=p,by=Object.fromEntries(['Supplier','Manufacturer','Machinery maker','Consultant','Buyer'].map(k=>[k,s.vendors.filter(v=>v.kind===k).length]))
  return <><div className="g">{Object.entries(by).map(([k,n])=><Card key={k}><div className="mu">{k}s</div><div className="big">{n}</div></Card>)}</div>
    <div style={{marginTop:12}}><VendorBox kind={null} {...p}/></div>
    <div className="row"><button className="b s" disabled={!s.vendors.length} onClick={()=>save('vendors.csv',csv(['Company','Type','Product','State','Contact','Source','Status','Note'],s.vendors.map(v=>[v.name,v.kind,v.product,v.state,v.contact,v.source,ST[v.st],v.note])),'text/csv')}>Download CSV</button></div></>
}
export function VendorCRM({s,patch,go}){
  const V=s.vendors,up=(id,p)=>patch(o=>({vendors:o.vendors.map(v=>v.id===id?{...v,...p}:v)})),[msg,setMsg]=useState(''),late=v=>v.fu&&v.fu<today()&&v.st<5
  const setSt=(v,x)=>{if(x>=2&&!v.contact)return setMsg('Add a contact for '+v.name+' in My Vendors before marking it “'+ST[x]+'”.');setMsg('');up(v.id,{st:x})}
  return <><div className="crm">{ST.map((x,i)=><Card key={x}><div className="mu">{x}</div><div className="big">{V.filter(v=>v.st===i).length}</div></Card>)}</div>
    {msg&&<Note>{msg}</Note>}
    {V.length?<Card><b>Pipeline</b><Table head={['Vendor','Type','Status','Last contact','Next follow-up','Note']} rows={V.map(v=>[<span>{v.name}{v.sample&&<Tag c="w">Sample</Tag>}</span>,v.kind,<select value={v.st} onChange={e=>setSt(v,+e.target.value)}>{ST.map((x,i)=><option key={x} value={i}>{x}</option>)}</select>,<input type="date" value={v.last||''} onChange={e=>up(v.id,{last:e.target.value})}/>,<span><input type="date" value={v.fu||''} onChange={e=>up(v.id,{fu:e.target.value})}/>{late(v)&&<Tag c="w">Overdue</Tag>}</span>,<input defaultValue={v.note} onBlur={e=>up(v.id,{note:e.target.value})} placeholder="Add note"/>])}/></Card>:<Card><div className="mu">No vendors yet. Add some in Suppliers or My Vendors.</div><button className="b s" onClick={()=>go('My Vendors')}>Open My Vendors</button></Card>}
    <Card><b>Communication log</b>{s.log.filter(l=>l.type==='comm').length?<Table head={['When','Entry']} rows={s.log.filter(l=>l.type==='comm').slice(0,15).map(l=>[ago(l.t),l.text])}/>:<div className="mu">Enquiries you approve in the Procurement Agent are logged here.</div>}</Card></>
}

/* ---------------- Roadmap ---------------- */
export function Roadmap({s,patch}){
  const c=ctxOf(s),base=tasksFor(c),tasks=allTasks(s,c),[nt,setNt]=useState(''),p=pctDone(s,c),nt_=i=>s.notes['t'+i]||{},setN=(i,x)=>patch(o=>({notes:{...o.notes,['t'+i]:{...(o.notes['t'+i]||{}),...x}}}))
  const blocked=i=>(tasks[i][1]==='—'||!tasks[i][1]?[]:String(tasks[i][1]).split(',').map(Number).filter(n=>n&&!s.done[n-1]))
  const next=tasks.findIndex((_,i)=>!s.done[i]&&!blocked(i).length),total=tasks.reduce((a,_,i)=>a+(+nt_(i).cost||0),0)
  return <><Chips s={s}/><Card><div className="row" style={{justifyContent:'space-between'}}><b>{p}% complete</b><span className="mu">{next>=0?'Next up: '+tasks[next][0]:'All tasks complete'} · Entered cost: {N(total)}</span></div><div className="bar" style={{marginTop:8}}><i style={{width:p+'%'}}/></div></Card>
    <Table head={['Done','#','Task','Depends on','Owner','Due','Cost ₹','Notes','']} rows={tasks.map((t,i)=>[<input type="checkbox" aria-label={'Done: '+t[0]} checked={!!s.done[i]} onChange={e=>patch(o=>({done:{...o.done,[i]:e.target.checked},...(e.target.checked?addLog('task','Done: '+t[0])(o):{})}))}/>,i+1,<span>{t[0]}{blocked(i).length>0&&!s.done[i]&&<Tag c="w">Waiting for {blocked(i).join(', ')}</Tag>}{i===next&&<Tag c="k">Next</Tag>}</span>,t[1]||'—',t[2],<input type="date" value={nt_(i).due||''} onChange={e=>setN(i,{due:e.target.value})}/>,<input type="number" min="0" style={{width:100}} value={nt_(i).cost||''} placeholder="TBD" onChange={e=>setN(i,{cost:e.target.value})}/>,<input defaultValue={nt_(i).note||''} onBlur={e=>setN(i,{note:e.target.value})} placeholder="Note"/>,i>=base.length?<button className="b s" onClick={()=>patch(o=>({tasks:o.tasks.filter((_,j)=>j!==i-base.length)}))}>Remove</button>:''])}/>
    <Card><div className="row"><input style={{flex:1,minWidth:200}} value={nt} onChange={e=>setNt(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&nt.trim()){patch(o=>({tasks:[...o.tasks,[nt.trim(),'—','You']]}));setNt('')}}} placeholder="Add your own task, e.g. Apply for trademark"/><button className="b" disabled={!nt.trim()} onClick={()=>{patch(o=>({tasks:[...o.tasks,[nt.trim(),'—','You']]}));setNt('')}}>Add task</button></div></Card></>
}

/* ---------------- Documents ---------------- */
export function Documents({s,patch}){
  const c=ctxOf(s),f=s.fin||defaultFin(c),[view,setView]=useState(null),x=calc(f)
  const rep=`# Feasibility report: ${c.product||'project'}\n\n`+reportSections(c,f).map((r,i)=>`## ${i+1}. ${r[0]}\n\n${r[1]}`).join('\n\n')
  const fin=`# Financial summary\n\n| Item | Value |\n|---|---|\n`+[['Monthly volume',f.v],['MRP / unit',N(f.m)],['Net realisation / unit',N(x.real)],['Variable cost / unit',N(f.c)],['Contribution / unit',N(x.con)],['Fixed costs / month',N(x.fx)],['Break-even units / month',x.be||'n/a'],['Monthly profit (base)',N(x.pr)],['Initial investment',N(f.i)]].map(r=>`| ${r[0]} | ${r[1]} |`).join('\n')
  const docs=[['Business report','Generated',rep,'feasibility-report.md'],['Financial summary','Generated',fin,'financial-summary.md'],...Object.entries(s.pg).filter(([,e])=>e.doc).map(([k,e])=>[k+' ('+e.doc.title+')',e.src,docMd(e.doc),slugf(k)+'.md']),
    ['Vendor list','Your records',csv(['Company','Type','Product','State','Contact','Source','Status'],s.vendors.map(v=>[v.name,v.kind,v.product,v.state,v.contact,v.source,ST[v.st]])),'vendors.csv'],
    ['Enquiry and activity log','Audit trail',csv(['When','Type','Entry'],s.log.map(l=>[new Date(l.t).toISOString(),l.type,l.text])),'activity-log.csv'],
    ['Quotation comparison','From pasted replies',csv(['Parameter',...s.qs.map(q=>q.v)],QF.map(([l,k])=>[l,...s.qs.map(q=>q.f[k]||'Not stated')])),'quotations.csv'],
    ['Whole project (backup)','JSON',JSON.stringify({...s,msgs:undefined},null,2),'project-backup.json']]
  return <><Card><div className="mu">Documents are built from your project and downloaded to your device. Secure upload of vendor files needs the backend.</div></Card>
    <Table head={['Document','Type','']} rows={docs.map(([n,t,body,file])=>[n,t,<div className="row"><button className="b s" onClick={()=>setView(view===n?null:n)}>{view===n?'Hide':'Preview'}</button><button className="b s" onClick={()=>save(file,body,/csv$/.test(file)?'text/csv':/json$/.test(file)?'application/json':'text/markdown')}>Download</button><Copy text={body}/></div>])}/>
    {view&&<Card><b>{view}</b>{(()=>{const d=docs.find(x=>x[0]===view);return /\.md$/.test(d[3])?<Md text={d[2]}/>:<pre className="pv">{d[2].slice(0,6000)}</pre>})()}</Card>}</>
}

/* ---------------- Notifications ---------------- */
export function Notifications({s,patch,go}){
  const c=ctxOf(s),tasks=allTasks(s,c),items=[
    ...(s.stage===1?[{k:'appr',t:Date.now(),text:'Enquiry draft is ready for your approval',to:'Procurement Agent',hi:1}]:[]),
    ...s.vendors.filter(v=>v.fu&&v.fu<today()&&v.st<5).map(v=>({k:'fu'+v.id+v.fu,t:new Date(v.fu).getTime(),text:'Follow-up overdue: '+v.name+' (due '+v.fu+')',to:'Vendor CRM',hi:1})),
    ...s.qs.map((q,i)=>({k:'q'+q.at,t:q.at,text:'Quotation from '+q.v+' added. Check it against the original reply.',to:'Quotations'})),
    ...tasks.map((t,i)=>({t,i,due:(s.notes['t'+i]||{}).due})).filter(x=>x.due&&x.due<today()&&!s.done[x.i]).map(x=>({k:'t'+x.i+x.due,t:new Date(x.due).getTime(),text:'Task overdue: '+x.t[0],to:'Roadmap',hi:1})),
    ...s.log.slice(0,12).map(l=>({k:l.id,t:l.t,text:l.text,to:null}))].sort((a,b)=>b.t-a.t)
  const unread=items.filter(i=>!s.read[i.k]).length
  return <><div className="row" style={{justifyContent:'space-between',margin:'0 0 10px'}}><b>{unread} unread</b><button className="b s" disabled={!unread} onClick={()=>patch(o=>({read:{...o.read,...Object.fromEntries(items.map(i=>[i.k,1]))}}))}>Mark all read</button></div>
    {items.length?items.map(i=><Card key={i.k}><div className="row" style={{justifyContent:'space-between'}}><div className="row">{s.read[i.k]?<Tag>Read</Tag>:<Tag c="w">New</Tag>}<span>{i.text}</span><small className="mu">{ago(i.t)}</small></div><div className="row">{i.to&&<button className="b s" onClick={()=>go(i.to)}>Open</button>}{!s.read[i.k]&&<button className="b s" onClick={()=>patch(o=>({read:{...o.read,[i.k]:1}}))}>Mark read</button>}</div></div></Card>):<Card><div className="mu">You are all caught up. Approvals, overdue follow-ups, tasks and quotations show up here.</div></Card>}</>
}

/* ---------------- Settings ---------------- */
export function Settings({s,patch}){
  const [f,setF]=useState(s.prof),[ok,setOk]=useState(false),[reset,setReset]=useState(false),u=k=>e=>{setOk(false);setF({...f,[k]:e.target.value})}
  return <><Card><b>Profile</b><div className="fm" style={{maxWidth:640}}><label>Name<input value={f.name} onChange={u('name')} autoComplete="name"/></label><label>Email<input type="email" value={f.email} onChange={u('email')} autoComplete="email"/></label><label>Company<input value={f.company} onChange={u('company')} autoComplete="organization"/></label><label>Language for AI answers<select value={f.lang} onChange={u('lang')}>{['English','Hindi','Marathi'].map(x=><option key={x}>{x}</option>)}</select></label></div>
    <label className="ck2"><input type="checkbox" checked disabled/> Ask me before any vendor is contacted (always on)</label>
    <div className="row" style={{marginTop:8}}><button className="b" onClick={()=>{patch({prof:f});setOk(true)}}>Save</button>{ok&&<span className="mu">Saved in this browser. Accounts need the backend.</span>}</div></Card>
  <Card><b>Your data</b><div className="mu">Everything is stored in this browser.</div><div className="row" style={{marginTop:8}}><button className="b s" onClick={()=>save('project-backup.json',JSON.stringify({...s,msgs:undefined},null,2),'application/json')}>Download backup</button><label className="b s up" style={{display:'inline-block',cursor:'pointer',padding:'9px 16px',borderRadius:10,width:'auto'}}>Restore backup<input type="file" accept="application/json" hidden onChange={async e=>{const fl=e.target.files[0];if(!fl)return;try{const j=JSON.parse(await fl.text());patch({...j,msgs:s.msgs})}catch{}}}/></label>
    {!reset?<button className="b s" onClick={()=>setReset(true)}>Clear project data</button>:<><span className="mu">This removes ideas, vendors, quotations and generated pages.</span><button className="b" onClick={()=>{patch({idea:'',pg:{},vendors:[],ideas:[],fin:null,log:[],read:{},tasks:[],notes:{},sel:{},done:{},qs:[],bomSel:{},bomAI:[],rep:'',stage:0,msgs:[]});setReset(false)}}>Yes, clear everything</button><button className="b s" onClick={()=>setReset(false)}>Cancel</button></>}</div></Card></>
}
