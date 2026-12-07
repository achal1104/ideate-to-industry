import {useState} from 'react'
import {Card,Tag,Note,Table,Md,useRun} from '../ui'
import {ask} from '../ai'
const SMP=<Note>Sample data for illustration. Live data needs the backend.</Note>
const inp={padding:9,border:'1px solid var(--bd)',borderRadius:9,background:'var(--card)',color:'var(--tx)',font:'inherit'}

export function MyIdeas({s,patch,go}){
  const has=!!s.idea
  return <><h2>My business ideas</h2><p className="mu">Ideas you have explored. Open one to continue in AI Chat.</p>
    {has?<Table head={['Idea','Stage','Open']} rows={[[s.idea,s.msgs.length?'In conversation':'Saved',<button className="b s" onClick={()=>go('AI Chat')}>Continue</button>]]}/>:<Card>No idea yet. Start in AI Chat.</Card>}
    <button className="b" onClick={()=>{patch({msgs:[],idea:''});go('AI Chat')}}>+ New idea</button><br/><br/>{SMP}</>
}
export function MarketResearch({s}){
  const [st,run]=useRun(),[t,setT]=useState('')
  return <><h2>Market research</h2><p className="mu">Demand drivers, competitors, pricing bands and trends for your idea. Directional, not live market data.</p>
    <button className="b" disabled={!!st||!s.idea} onClick={()=>run(async()=>setT(await ask('Write a market research brief: demand drivers, customer segments, competitor types, pricing bands, trends, and what to verify. No invented numbers or company names.',s.idea)))}>Generate brief</button> <span className="mu">{st||(!s.idea&&'Add an idea in AI Chat first')}</span>
    {t&&<Card><Md text={t}/></Card>}</>
}
const STAGES=['AI-discovered','Contacted','Replied','Quote received','Shortlisted']
export function VendorCRM(){
  const [rows,setRows]=useState([['Sample Coconut Co. A','Desiccated coconut',0],['Sample Packaging B','Pouches',1],['Sample Machinery C','Baking oven',3]])
  return <><h2>Vendor CRM</h2><Table head={['Vendor','Product','Stage','Notes']} rows={rows.map((r,i)=>[r[0],r[1],<select value={r[2]} onChange={e=>setRows(rows.map((x,j)=>j===i?[x[0],x[1],+e.target.value]:x))}>{STAGES.map((x,k)=><option key={x} value={k}>{x}</option>)}</select>,<input style={inp} placeholder="Add note"/>])}/>{SMP}</>
}
export function Notifications(){
  const [n,setN]=useState([['Enquiry draft is ready for approval',1],['Quotation parsed: review before use',1],['Roadmap: licences task is due',0]])
  return <><h2>Notifications</h2>{n.map((x,i)=><Card key={i}><div className="row">{x[1]?<Tag c="w">New</Tag>:<Tag>Read</Tag>} {x[0]} {x[1]?<button className="b s" onClick={()=>setN(n.map((y,j)=>j===i?[y[0],0]:y))}>Mark read</button>:null}</div></Card>)}{SMP}</>
}
export function Settings(){
  const [f,setF]=useState({name:'',email:'',company:'',lang:'English',consent:true}),[ok,setOk]=useState(false),u=k=>e=>setF({...f,[k]:e.target.type==='checkbox'?e.target.checked:e.target.value})
  return <><h2>Account settings</h2><Card><div style={{display:'grid',gap:8,maxWidth:420}}>
    <input style={inp} placeholder="Name" value={f.name} onChange={u('name')}/><input style={inp} placeholder="Email" value={f.email} onChange={u('email')}/><input style={inp} placeholder="Company" value={f.company} onChange={u('company')}/>
    <select style={inp} value={f.lang} onChange={u('lang')}>{['English','Hindi','Marathi'].map(x=><option key={x}>{x}</option>)}</select>
    <label><input type="checkbox" checked={f.consent} onChange={u('consent')}/> Ask me before any vendor is contacted</label>
    <button className="b" onClick={()=>setOk(true)}>Save</button>{ok&&<span className="mu">Saved on this screen only; accounts need the backend.</span>}</div></Card></>
}
export function SignIn({go}){
  const [m,setM]=useState('Google'),[sent,setSent]=useState(false)
  return <section style={{maxWidth:420,margin:'40px auto'}}><h2>Sign in or register</h2>
    <div className="row">{['Google','Email','Mobile OTP','Business'].map(x=><button key={x} className={'b '+(m===x?'':'s')} onClick={()=>{setM(x);setSent(false)}}>{x}</button>)}</div>
    <Card>{m==='Google'?<button className="b" onClick={()=>go('Overview')}>Continue with Google (demo)</button>
      :<div style={{display:'grid',gap:8}}>{m==='Mobile OTP'?<><input style={inp} placeholder="Mobile number"/>{sent&&<input style={inp} placeholder="Enter OTP"/>}<button className="b" onClick={()=>sent?go('Overview'):setSent(true)}>{sent?'Verify':'Send OTP'}</button></>
      :<>{m==='Business'&&<><input style={inp} placeholder="Company name"/><input style={inp} placeholder="GSTIN (optional)"/></>}<input style={inp} placeholder="Email"/><input style={inp} type="password" placeholder="Password"/><button className="b" onClick={()=>go('Overview')}>{m==='Business'?'Register business':'Continue'}</button></>}</div>}</Card>
    <Note>Demo screen: no real accounts yet. Nothing is sent or stored.</Note></section>
}
const adm=(title,head,rows,note)=>()=><><h2>{title}</h2><Table head={head} rows={rows}/>{note||SMP}</>
export const AdminUsers=adm('User management',['User','Plan','Role','Status'],[['Sample user 1','Entrepreneur','Member','Active'],['Sample user 2','Free Explorer','Member','Active'],['Sample admin','Enterprise','Admin','Active']])
export const AdminCategories=adm('Business category management',['Category','Sub-categories','Status'],[['Food manufacturing','12','Live'],['EV components','8','Live'],['Packaging','9','Draft']])
export const AdminSuppliers=adm('Supplier & manufacturer database',['ID','Company','Category','Status','Last verified'],[['SUP-0001','Sample Coconut Co. A','Raw material','AI-discovered','—'],['MFR-0001','Sample Contract Foods','Contract manufacturer','Publicly listed','—']])
export const AdminAI=adm('AI model & usage',['Agent','Calls (7d)','Avg tokens','Flags'],[['Business Feasibility','—','—','0'],['Quotation Analysis','—','—','0']],<Note>Values appear once the server logs usage.</Note>)
export const AdminComms=adm('Vendor communication logs',['Time','Vendor','Channel','Status'],[['—','Sample Coconut Co. A','Email','Draft, not sent']])
export const AdminQuotes=adm('Quotation monitoring',['Vendor','Product','Source','Verified'],[['Sample Coconut Co. A','Desiccated coconut','Pasted vendor reply','Needs user check']])
export const AdminBilling=adm('Subscription management',['Account','Plan','Price','Status'],[['Sample user 1','Entrepreneur','₹999 / month','Demo, not charged'],['Sample user 2','Business Professional','₹2,999 / month','Demo, not charged'],['Sample org','Business Enterprise','From ₹9,999 / month','Demo, not charged']])
export const AdminPay=adm('Payments and invoices',['Invoice','Account','Amount','Gateway','Status'],[['INV-0001','Sample user 1','₹999','Razorpay (not connected)','Not issued']],<Note>Payments go live once a gateway such as Razorpay is connected.</Note>)
export const AdminMfr=adm('Manufacturer database',['ID','Company','Type','Capability','Status','Last verified'],[['MFR-0001','Sample Contract Foods','Contract manufacturer','Biscuits, 20 t/month','Publicly listed','—'],['MFR-0002','Sample PCB Works','PCB manufacturer','2-layer, 4-layer boards','AI-discovered','—'],['MFR-0003','Sample EMS Assembly','OEM / ODM','SMT assembly and testing','AI-discovered','—']])
export const AdminModels=adm('AI model management',['Agent','Model','Prompt version','Status'],[['Business Discovery','Set by ANTHROPIC_MODEL','v1','Active'],['Business Feasibility','Set by ANTHROPIC_MODEL','v1','Active'],['Quotation Analysis','Set by ANTHROPIC_MODEL','v1','Active'],['Compliance Research','Set by ANTHROPIC_MODEL','v1','Active']],<Note>Model and prompt changes are made in server/agents.js and the environment today.</Note>)
export const AdminAPI=adm('API management',['Key','Scope','Created','Status'],[['demo-key-1','Read only','—','Inactive']])
export const AdminAnalytics=adm('System analytics',['Metric','Value'],[['Daily active users','—'],['Reports generated','—'],['Enquiries approved','—']],<Note>Connect analytics to see real numbers.</Note>)
