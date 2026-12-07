import {useMemo,useState} from 'react'
import {Card,Tag,Note,Table} from '../ui'
import {SUP,ST,OPP,OCAT,OBUD,REP,CRIT} from '../data'
export const HID=['Discover Businesses','AI Business Planner','Manufacturing Opportunities','Product & Component Discovery','Suppliers Directory','Manufacturers Directory','Raw Materials Directory','Machinery Directory','Business Consultants','Potential Buyers']
const inp={padding:9,border:'1px solid var(--bd)',borderRadius:9,background:'var(--card)',color:'var(--tx)',font:'inherit'}
const Chips=({go,cur})=><div className="row" style={{flexWrap:'wrap',gap:6,margin:'0 0 16px'}}>{HID.map(x=><button key={x} className={'b '+(x===cur?'':'s')} onClick={()=>go(x)}>{x}</button>)}</div>
const NA='Not available yet. To be verified from a public source.'
// Every supplier profile shows all 16 spec fields. Missing data is never invented.
export function Profile({r,onClose}){
  const f=[['Company name',r.n],['Description',r.desc||NA],['Operating address',NA],['City and state',r.state||NA],['Website',NA],['Contact number',NA],['Official email',NA],['Product catalogue',r.product],['Product specifications',NA],['Minimum order quantity',NA],['Indicative price',NA],['Certifications',NA],['Manufacturing capacity',NA],['Geographic coverage',r.state||NA],['Source and verification status',<Tag key="s">{ST[r.st]}</Tag>],['Last verified date','Not verified yet']]
  return <Card><div className="row" style={{justifyContent:'space-between'}}><b>{r.n}</b><button className="b s" onClick={onClose}>Close</button></div>
    <Table head={['Field','Value']} rows={f}/><Note>Sample record. A company stays "AI-discovered" until evidence exists.</Note></Card>
}
const SUPROWS=SUP.map(x=>({n:x[0],product:x[1],state:x[2],st:x[3],cat:/film|pouch|carton|packag/i.test(x[1])?'Packaging material':'Raw material'})).concat([['Sample Logistics K','Cold-chain transport','Maharashtra','Logistics provider'],['Sample Tech Provider L','Process and recipe software','Karnataka','Technology provider'],['Sample Electricals M','Motors and control panels','Gujarat','Electrical equipment'],['Sample Spares N','Machine spare parts','Punjab','Spare parts'],['Sample Chemicals O','Food-grade additives','Gujarat','Chemical supplier'],['Sample Agro P','Agricultural commodities','Maharashtra','Agricultural commodity']].map(x=>({n:x[0],product:x[1],state:x[2],st:0,cat:x[3]})))
const MFR=[['Sample Contract Foods','Contract manufacturing','Maharashtra'],['Sample OEM Works','OEM assembly','Gujarat'],['Sample PCB Labs','PCB and testing','Karnataka']].map(x=>({n:x[0],product:x[1],state:x[2],st:0,cat:'Manufacturer'}))
const RAW=[['Wheat flour','Biscuit base'],['Sugar','Sweetening'],['Desiccated coconut','Flavour'],['Packaging film','Packaging']].map((x,i)=>({n:'Sample '+x[0]+' Co.',product:x[0],state:['Maharashtra','Kerala','Tamil Nadu','Gujarat'][i],st:i%2,cat:'Raw material'}))
const MAC=[['Dough mixer'],['Baking oven'],['Packaging machine'],['Cooling conveyor']].map((x,i)=>({n:'Sample '+x[0]+' Works',product:x[0],state:['Gujarat','Maharashtra','Punjab','Karnataka'][i],st:0,cat:'Machinery'}))
const CON=[['FSSAI consultant'],['Chartered accountant'],['Factory layout'],['Branding agency']].map((x,i)=>({n:'Sample '+x[0],product:x[0],state:['Maharashtra','Delhi','Gujarat','Maharashtra'][i],st:1,cat:'Consultant'}))
const BUY=[['Grocery distributor'],['Cafe chain'],['Hotel group'],['Export distributor']].map((x,i)=>({n:'Sample '+x[0],product:x[0],state:['Maharashtra','Karnataka','Goa','Gujarat'][i],st:0,cat:'Buyer'}))
export function Directory({title,intro,rows,go,cur}){
  const [q,setQ]=useState(''),[stt,setS]=useState(''),[v,setV]=useState(''),[ty,setTy]=useState(''),[sel,setSel]=useState(null),types=[...new Set(rows.map(r=>r.cat))]
  const states=[...new Set(rows.map(r=>r.state))]
  const out=useMemo(()=>rows.filter(r=>(!q||(r.n+r.product).toLowerCase().includes(q.toLowerCase()))&&(!stt||r.state===stt)&&(v===''||String(r.st)===v)&&(!ty||r.cat===ty)),[rows,q,stt,v,ty])
  return <><p className="mu">{intro}</p><Chips go={go} cur={cur}/>
    <div className="row" style={{flexWrap:'wrap',gap:8,margin:'0 0 14px'}}><input style={inp} placeholder="Search name or product" value={q} onChange={e=>setQ(e.target.value)}/>
      <select style={inp} value={stt} onChange={e=>setS(e.target.value)}><option value="">All locations</option>{states.map(x=><option key={x}>{x}</option>)}</select>
      <select style={inp} value={v} onChange={e=>setV(e.target.value)}><option value="">Any status</option>{ST.map((x,i)=><option key={x} value={i}>{x}</option>)}</select>
      {types.length>1&&<select style={inp} value={ty} onChange={e=>setTy(e.target.value)} aria-label="Supplier type"><option value="">All types</option>{types.map(x=><option key={x}>{x}</option>)}</select>}</div>
    {sel&&<Profile r={sel} onClose={()=>setSel(null)}/>}
    <div className="g">{out.map(r=><Card key={r.n}><b>{r.n}</b><div className="mu">{r.product} · {r.state}</div><Tag>{ST[r.st]}</Tag><br/><br/><button className="b s" onClick={()=>setSel(r)}>View profile</button></Card>)}{!out.length&&<Card>No records match these filters.</Card>}</div>
    <Note>Sample data. Real records need sources and verification. Capacity and price filters switch on once records carry verified values.</Note></>
}
const D=(title,intro,rows)=>props=><Directory title={title} intro={intro} rows={rows} go={props.go} cur={title}/>
export const SuppliersDir=D('Suppliers Directory','Raw material and packaging suppliers with source and status.',SUPROWS)
export const MfrDir=D('Manufacturers Directory','OEM, ODM and contract manufacturers.',MFR)
export const RawDir=D('Raw Materials Directory','Materials by supplier, with MOQ and delivery after quotes.',RAW)
export const MacDir=D('Machinery Directory','Machines and makers; request quotes via the Procurement Agent.',MAC)
export const ConDir=D('Business Consultants','Consultants with public source and status.',CON)
export const BuyDir=D('Potential Buyers','Prospective customers with lead source and outreach status.',BUY)
export const SupplierDash=({go})=><Directory title="Supplier discovery" intro="Filter by location, product and status. Open a profile to see all 16 fields." rows={SUPROWS} go={go} cur=""/>
export function Discover({go,patch}){
  const [t,setT]=useState(''),[b,setB]=useState(100)
  const out=OPP.filter(o=>OBUD[o[0]]<=b)
  return <><Chips go={go} cur="Discover Businesses"/><div className="card"><input style={{...inp,width:'100%'}} placeholder="Describe the business you want to start…" value={t} onChange={e=>setT(e.target.value)}/><br/><br/><button className="b" onClick={()=>{patch({pending:t||'Suggest a manufacturing business under ₹20 lakh'});go('AI Chat')}}>Ask the AI consultant</button></div>
    <h3>Or browse by budget</h3><label>Up to ₹{b} lakh <input type="range" min="10" max="100" step="5" value={b} onChange={e=>setB(+e.target.value)}/></label>
    <div className="g">{out.map(o=><Card key={o[0]}><b>{o[0]}</b><div className="mu">{OCAT[o[0]]} · from ₹{OBUD[o[0]]} lakh</div></Card>)}</div></>
}
export function Planner({go,patch,s}){
  const [i,setI]=useState(s.idea||'')
  return <><Chips go={go} cur="AI Business Planner"/><div className="card"><input style={{...inp,width:'100%'}} placeholder="Your business idea" value={i} onChange={e=>setI(e.target.value)}/><br/><br/><button className="b" disabled={!i.trim()} onClick={()=>{patch({idea:i,pending:'Generate the full business report for: '+i+'. List your assumptions first.'});go('AI Chat')}}>Generate 25-section plan</button></div>
    <h3>Every plan covers</h3><div className="g">{REP.map((x,k)=><Card key={x}><span className="mu">{k+1}</span> {x}</Card>)}</div></>
}
export function MfgOpps({go}){
  const [c,setC]=useState('')
  const cats=[...new Set(Object.values(OCAT))]
  return <><Chips go={go} cur="Manufacturing Opportunities"/><select style={inp} value={c} onChange={e=>setC(e.target.value)}><option value="">All categories</option>{cats.map(x=><option key={x}>{x}</option>)}</select><br/><br/>
    <Table head={['Idea','Category','Budget',...CRIT.map(x=>x[0])]} rows={OPP.filter(o=>!c||OCAT[o[0]]===c).map(o=>[o[0],OCAT[o[0]],'₹'+OBUD[o[0]]+' lakh',...o.slice(1).map(v=>'●'.repeat(v)+'○'.repeat(5-v))])}/><Note>Scores are transparent criteria, not profit promises.</Note></>
}
export function Components({go}){
  return <><Chips go={go} cur="Product & Component Discovery"/><div className="g">{['EV controller PCB','Solar junction box','Industrial gaskets and seals','Compostable pouches','Plastic recycling pellets'].map(x=><Card key={x}><b>{x}</b><div className="mu">Find makers, parts and test labs</div><button className="b s" onClick={()=>go('Manufacturers Directory')}>Find manufacturers</button></Card>)}</div></>
}
