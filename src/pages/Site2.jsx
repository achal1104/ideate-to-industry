import {useState} from 'react'
import {ST,PH,PROBLEMS,OPP,OCAT,OBUD,CRIT,DIRS,DIRDESC,PFAQ,ABOUT_PILLARS,VALUES,DIRECTORS,OPENSEATS,WHO,REACH,ROLES,CONTACT} from '../data'
import {Tag} from '../ui'
import {Ic} from '../icons.jsx'
import {Contact as ContactForm} from './Site.jsx'
const Sec=({e,t,s,children})=><><div className="x-sh"><small>{e}</small><h2>{t}</h2>{s&&<p>{s}</p>}</div>{children}</>
const Hero=({e,t,l,children})=><div className="x-ph"><div><small className="x-ey">{e}</small><h1>{t}</h1><p>{l}</p></div>{children&&<div className="x-art">{children}</div>}</div>
const Minis=({a})=>a.map((x,i)=><div className="x-mini" key={i}><b>{x[0]}</b><span>{x[1]}</span></div>)
const VRows=({a})=>a.map((x,i)=><div className="x-vr" key={i}><b className="x-vn">{x[0]}</b><div><h3>{x[1]}</h3><div className="mu">{x[2]}</div></div></div>)
const Ladder=()=><div className="x-ladder">{ST.map((x,i)=><span key={x}>{i>0&&<i>→ </i>}<span className="x-l">{x}</span></span>)}</div>
const Steps=({a})=><div className="x-tl">{a.map((x,i)=><div className="x-st" key={i}><b className="n">{i+1}</b><b>{x[0]}</b><div className="mu" style={{marginTop:6}}>{x[1]}</div></div>)}</div>
const Cta=({go})=><div className="x-cta2"><h2>One idea. One AI platform. Everything required to build a business.</h2><p style={{opacity:.85,margin:'0 0 18px'}}>Describe your idea and let the agents do the research.</p><button className="b" style={{background:'#fff',color:'#0b1f4d'}} onClick={()=>go('AI Chat')}>Start with your idea</button></div>
const Info=a=><div className="card" key={a[1]}><div style={{fontSize:26}}>{a[0]}</div><b>{a[1]}</b><div className="mu">{a[2]}</div></div>
const CAP=[['A','AI Business Consultant','Discuss any business idea and get detailed guidance.'],['B','AI Market Intelligence','Research markets, competitors, demand, pricing and manufacturers.'],['C','Supplier & Manufacturer Discovery','Find suppliers, machinery vendors, raw material providers, consultants and customers, with source and status.'],['D','AI Procurement Agent','Contact vendors, request quotations, follow up and compare proposals, only with your approval.'],['E','Business Execution Manager','Track milestones, tasks, budgets and vendor interactions in one dashboard.']]
const AGS=[['bulb','Business Discovery','Understands ideas and recommends opportunities'],['trend','Market Research','Demand, market size, competitors and trends'],['calc','Business Feasibility','Investment, costs, margins, break-even'],['gear','Manufacturing Intelligence','Processes, machinery and factory needs'],['clip','Raw Material','Bills of materials and material sourcing'],['search','Supplier Discovery','Searches and classifies suppliers'],['factory','Manufacturer Discovery','OEM, ODM and contract manufacturers'],['target','Buyer Discovery','Prospective customers and B2B leads'],['mail','Vendor Communication','Enquiries and follow-ups, with approval'],['bars','Quotation Analysis','Extracts, standardises and compares quotes'],['cal','Business Execution','Milestones, tasks and progress'],['shield','Compliance Research','Licences, regulations and requirements']]
const JR=[['Register','Google, email and password, mobile OTP or a business account.'],['Discover','Ask AI to suggest a business or enter your own idea.'],['Converse','AI asks about budget, scale, geography, premises and customers.'],['Report','A full feasibility and execution report, 25 sections.'],['Find partners','Suppliers, manufacturers and consultants with source and status.'],['Contact vendors','You choose vendors and authorise the AI to contact them.'],['Collect quotes','Responses are extracted and compared side by side.'],['Execute','Track setup progress on one dashboard.']]
const CASE=['Business model comparison','Product development','Raw material suppliers','Machinery suppliers','Manufacturing consultants','Packaging and branding','Potential buyers','Financial model','Execution roadmap','Procurement agent']
const SECU=['Role-based access','Encrypted storage','Consent-based vendor outreach','Opt-out and suppression','Communication audit trail','Source attribution','Prompt-injection protection','AI identifies itself to vendors']
const PHS=[['AI Business Intelligence MVP','Phase 1 · 8–12 weeks'],['Industrial Intelligence','Phase 2 · 6–8 weeks'],['AI Procurement Agent','Phase 3 · 8–12 weeks'],['Business Execution Platform','Phase 4 · 8–12 weeks']]
const OppRows=()=>OPP.map((o,i)=><div className="x-opp" key={o[0]}><b className="x-rk">{i+1}</b><div className="x-on"><b>{o[0]}</b><span className="mu">{OCAT[o[0]]} · from ₹{OBUD[o[0]]} lakh</span></div><div className="x-bars">{o.slice(1).map((v,k)=><div key={k} title={CRIT[k][0]}><i style={{height:v*7+4}}/><small>{CRIT[k][0].split(' ')[0]}</small></div>)}</div></div>)

const H=({t,s,children,id})=><section className="hm-sec" id={id}><header className="hm-hd"><h2>{t}</h2>{s&&<p>{s}</p>}</header>{children}</section>
const STX='The AI can suggest sample companies, but it never calls a company verified without evidence.'
export function Home2({patch,go}){
  const [q,setQ]=useState(''),start=v=>{patch({pending:v||PH[0]});go('AI Chat')},ex='I want to start a coconut biscuit manufacturing brand in Pune with an investment of ₹25 lakh.'
  return <div className="hm-wrap">
    <div className="x-hero2"><h2>From business idea to reality. Powered by AI.</h2><div style={{opacity:.9,maxWidth:680}}>Discover business opportunities, research industries, find manufacturers, connect with suppliers and build your business with one intelligent AI platform.</div>
      <form className="x-sb" onSubmit={e=>{e.preventDefault();start(q)}}><input aria-label="Describe your business idea" placeholder="Describe the business you want to start..." value={q} onChange={e=>setQ(e.target.value)}/><button className="b" type="submit">Start</button></form>
      {PH.slice(1).map(x=><button type="button" className="x-chp" key={x} onClick={()=>start(x)}>{x}</button>)}</div>
    <div className="hm-stats">{[['12','specialist AI agents'],['8','steps from idea to execution'],['25','sections in every report'],['6','levels of supplier status']].map(x=><div key={x[1]}><b>{x[0]}</b><span>{x[1]}</span></div>)}</div>

    <section className="hm-sec hm-split"><header className="hm-hd"><h2>Starting a business means coordinating a dozen kinds of people</h2><p>Consultants, suppliers, machinery makers, licensing, logistics, distributors and buyers, all found one by one.</p></header>
      <ul className="hm-cons">{PROBLEMS.map(x=><li key={x}>{x}</li>)}</ul></section>

    <H t="Five capabilities on one platform"><div className="hm-bento">{CAP.map((c,i)=><div className={'hm-bt hm-bt'+i} key={c[0]}><span className="x-badge">{c[0]}</span><h3>{c[1]}</h3><p>{c[2]}</p></div>)}</div></H>

    <H t="From idea to execution in eight steps"><ol className="hm-led">{JR.map((x,i)=><li key={x[0]}><b>{i+1}</b><div><h3>{x[0]}</h3><p>{x[1]}</p></div></li>)}</ol></H>

    <H t="A team of specialists, not one chatbot" s="All agents share one project context, your requirements and an evidence record."><div className="hm-ros">{AGS.map(a=><div key={a[1]}><span className="hm-ic"><Ic n={a[0]}/></span><div><b>{a[1]}</b><small>{a[2]}</small></div></div>)}</div></H>

    <H t="A company is never called verified without evidence" s="Every record shows where it came from and how far it has been checked."><div className="hm-stair">{ST.map((x,i)=><div key={x} style={{minHeight:64+i*30}}><small>Level {i+1}</small><b>{x}</b></div>)}</div><p className="mu hm-cap">{STX}</p></H>

    <section className="hm-sec hm-split"><header className="hm-hd"><h2>Coconut biscuit brand in Pune with ₹25 lakh</h2><p>One request produces the full set on the right, with disclosed assumptions.</p>
      <div className="hm-req"><span>You</span>{ex}</div><button className="b" onClick={()=>start(ex)}>Try this idea</button></header>
      <ol className="hm-chk2">{CASE.map((x,i)=><li key={x}><b>{'ABCDEFGHIJ'[i]}</b>{x}</li>)}</ol></section>

    <H t="Ideas ranked on criteria you can inspect" s="Bar height shows the score for each criterion. No profit promises."><div className="hm-panel"><OppRows/></div></H>

    <H t="Built for people at every stage"><div className="hm-who">{WHO.map(w=><div key={w[1]}><b>{w[1]}</b><span>{w[2]}</span></div>)}</div></H>

    <H t="Consent and an audit trail on every outreach"><ul className="hm-sec2">{SECU.map(x=><li key={x}>{x}</li>)}</ul></H>

    <H t="Four build phases" s="Indicative planning estimates, not delivery commitments."><ol className="hm-ph">{PHS.map(x=><li key={x[0]}><small>{x[1]}</small><b>{x[0]}</b></li>)}</ol></H>
    <Cta go={go}/></div>
}
export function About2({go}){
  return <div className="x-wrap"><Hero e="About us" t="We turn a business idea into a plan, a supplier list and a running project" l="Ideate to Industry helps founders discover opportunities, test them with evidence, find the right partners and track execution, with AI that assists and people who decide."><Minis a={[['12','specialist agents'],['6','evidence levels'],['0','orders without your approval']]}/></Hero>
    <div className="x-band"><div className="q">“One idea. One AI platform. Everything required to build a business.”</div></div>
    <Sec e="What we do" t="Discover, plan, execute"><VRows a={ABOUT_PILLARS.map((a,i)=>['0'+(i+1),a[1],a[2]])}/></Sec>
    <Sec e="Principles" t="How we work"><VRows a={VALUES.map((v,i)=>[String.fromCharCode(65+i),v[0],v[1]])}/></Sec>
    <Sec e="Leadership" t="The people behind it"><div className="g">{DIRECTORS.map(p=><div className="card" style={{textAlign:'center'}} key={p.n}><div className="x-av">{p.n.split(' ').map(w=>w[0]).slice(0,2).join('')}</div><b>{p.n}</b><div className="mu">{p.r}</div><div className="mu" style={{marginTop:6}}>{p.bio}</div></div>)}</div></Sec>
    <Sec e="Join us" t="Open seats"><div className="g">{OPENSEATS.map(Info)}</div></Sec><Cta go={go}/></div>
}
const E0={name:'',email:'',phone:'',company:'',role:ROLES[0],msg:''},RI=['flag','factory','brief','users'],RR=[0,1,3,4]
export function Contact2(){
  const [f,setF]=useState(E0),[er,setEr]=useState({}),[res,setRes]=useState(''),[busy,setBusy]=useState(false),[pick,setPick]=useState(-1),set=k=>e=>setF({...f,[k]:e.target.value})
  const choose=i=>{setPick(i);setF({...f,role:ROLES[RR[i]],msg:f.msg||REACH[i][1]+'. '})}
  const submit=async e=>{e.preventDefault();const x={};if(f.name.trim().length<2)x.name='Enter your name';if(!/^\S+@\S+\.\S+$/.test(f.email))x.email='Enter a valid email';if(f.msg.trim().length<10)x.msg='Write at least 10 characters';setEr(x);if(Object.keys(x).length)return
    setBusy(true);const lead={...f,at:new Date().toISOString()}
    try{const L=JSON.parse(localStorage.getItem('iti-leads')||'[]');localStorage.setItem('iti-leads',JSON.stringify([...L,lead].slice(-50)))}catch{}
    try{const r=await fetch('/api/contact',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(lead)});if(!r.ok)throw 0;setRes('ok')}catch{setRes('local')}
    setBusy(false);setF(E0);setPick(-1)}
  const ch=[['mail','Email',CONTACT.email,'mailto:'+CONTACT.email],['phone','Phone',CONTACT.phone,'tel:'+CONTACT.phone],['pin','Address',CONTACT.address],['clock','Hours',CONTACT.hours]].filter(c=>c[2])
  return <div className="ct"><header className="ct-hd"><h1>Tell us what you are building</h1><p>Founders, suppliers, consultants and partners are all welcome. Share a few details and the team will reply on the email you give.</p></header>
    <div className="ct-grid"><form className="ct-form" onSubmit={submit} noValidate>{res?<div className={'ct-done '+res}><b>{res==='ok'?'Message received':'Saved in this browser only'}</b><p>{res==='ok'?'Thank you. We will reply on the email you provided.':'The contact server is not running, so nothing has been sent yet.'}</p><button type="button" className="b s" onClick={()=>setRes('')}>Send another message</button></div>:<>
      <h2>Send us a message</h2>
      <div className="ct-row"><label>Name<input value={f.name} onChange={set('name')} autoComplete="name"/>{er.name&&<span className="er">{er.name}</span>}</label><label>Email<input type="email" value={f.email} onChange={set('email')} autoComplete="email"/>{er.email&&<span className="er">{er.email}</span>}</label></div>
      <div className="ct-row"><label>Phone (optional)<input type="tel" value={f.phone} onChange={set('phone')} autoComplete="tel"/></label><label>Company (optional)<input value={f.company} onChange={set('company')} autoComplete="organization"/></label></div>
      <label>I am a<select value={f.role} onChange={set('role')}>{ROLES.map(r=><option key={r}>{r}</option>)}</select></label>
      <label>Message<textarea rows="6" value={f.msg} onChange={set('msg')} placeholder="Your idea, your role or the partnership you have in mind"/>{er.msg&&<span className="er">{er.msg}</span>}</label>
      <button className="b ct-go" disabled={busy}>{busy?'Sending…':'Send message'}</button></>}</form>
      <aside className="ct-side"><h2>What brings you here?</h2><div className="ct-opts">{REACH.map((r,i)=><button type="button" key={r[1]} className={pick===i?'on':''} onClick={()=>choose(i)}><span className="hm-ic"><Ic n={RI[i]}/></span><span><b>{r[1]}</b><small>{r[2]}</small></span></button>)}</div>
        <h2>What happens next</h2><ol className="ct-steps">{[['You write','Tell us your idea, role or partnership.'],['The team reviews','Your message reaches the right person.'],['We follow up','We reply on the email you provide.']].map(x=><li key={x[0]}><b>{x[0]}</b><span>{x[1]}</span></li>)}</ol>
        {ch.length>0&&<><h2>Reach us directly</h2><ul className="ct-ch">{ch.map(c=><li key={c[1]}><Ic n={c[0]} s={18}/>{c[3]?<a href={c[3]}>{c[2]}</a>:c[2]}</li>)}</ul></>}</aside></div>
    <section className="ct-faq"><h2>Before you write</h2><div>{PFAQ.map(q=><details key={q[0]}><summary>{q[0]}</summary><p>{q[1]}</p></details>)}</div></section></div>
}
export function Opportunities2({go}){
  return <div className="x-wrap"><Hero e="Opportunities" t="Ideas ranked on criteria you can inspect" l="Every idea is scored on the same criteria. No profit promises, only visible reasoning."><Minis a={CRIT.map((c,i)=>[i+1,c[0]])}/></Hero>
    <Sec e="Ranking" t="Current shortlist" s="Bar height shows the score for each criterion."><OppRows/></Sec><Cta go={go}/></div>
}
export function Directories2({go}){
  return <div className="x-wrap"><Hero e="Directories" t="Every kind of partner, in one place" l="Suppliers, manufacturers, raw materials, machinery, consultants and buyers, each with a source and a verification status."/>
    <div className="x-rl">{DIRS.map(x=><a key={x[1]} href="#" className="x-rw" onClick={e=>{e.preventDefault();go(x[1])}}><span className="ri"><Ic n={['search','factory','clip','gear','brief','target'][DIRS.indexOf(x)]} s={26}/></span><span><b>{x[1]}</b><span className="mu">{DIRDESC[x[1]]}</span></span><span className="ar">→</span></a>)}</div>
    <Sec e="Status" t="How a record earns trust"><div className="card"><Ladder/></div></Sec><Cta go={go}/></div>
}
export function HowItWorks2({go}){
  return <div className="x-wrap"><Hero e="How it works" t="From a sentence to a running business" l="AI never places an order, accepts a commitment or makes a payment without your explicit approval."/>
    <div className="x-zz">{JR.map((s,i)=><div className="x-zi" key={s[0]}><span className="dot">{i+1}</span><div className="c"><b>{s[0]}</b><div className="mu">{s[1]}</div></div></div>)}</div>
    <Sec e="Evidence" t="How a supplier earns trust"><div className="card"><Ladder/></div></Sec><Cta go={go}/></div>
}
