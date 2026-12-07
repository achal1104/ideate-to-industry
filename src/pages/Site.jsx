import {useEffect,useState} from 'react'
import {Card,Tag,Note,Reveal,PageHead,Faq} from '../ui'
import {ST,IND,FAQ,PAIN,PH,DIRS,PH4,MODS2,AG,OPP,OCAT,OBUD,OINFO,CRIT,WHOT,MGROUPS,ACTION_POINTS,DIRDESC,HOW,GUARD,EXAMPLE,PCMP,ADDONS,PFAQ,ABOUT_PILLARS,VALUES,PROBLEMS,DIRECTORS,OPENSEATS,GOVERN,REACH,ROLES,WHO,TRUST,COMPANY,CONTACT} from '../data'

const PLANS=[['Free Explorer',0,false,'Try the platform','Explore ideas and get a feel for the AI consultant.',['Limited AI conversations','Basic business ideas','Limited supplier discovery','Basic feasibility reports']],['Entrepreneur',999,false,'For first-time founders','Plan your venture with roadmaps and projections.',['Extended AI conversations','Business roadmaps','Market research','Supplier discovery','Financial projections','Limited workspaces']],['Business Professional',2999,true,'For serious builders','Run procurement and compare vendors.',['Advanced feasibility','Supplier and manufacturer discovery','Buyer lead discovery','Machinery and raw material research','Procurement workflows','Quotation comparison','Multiple projects']],['Business Enterprise',9999,false,'For teams and institutions','Scale across projects, teams and systems.',['Team members','Advanced AI agents','Vendor CRM','Procurement management','Custom reports','API access','Custom industry intelligence']]]
const Sec=({t,sub,children,id})=><Reveal className="sec"><h2 id={id}>{t}</h2>{sub&&<p className="sub">{sub}</p>}{children}</Reveal>
const CtaBand=({go,t='One Idea. One AI Platform.',p='Everything required to build a business.',b='Start with your idea',to='AI Chat'})=><Reveal className="cta"><h2>{t}</h2><p>{p}</p><button className="b" onClick={()=>go(to)}>{b}</button></Reveal>

const AGI=['🧭','📈','🧮','🏭','🧾','🔎','🏗️','🛒','✉️','📊','✅','📜']
const TILE_TEXT={Discover:'Start from a blank page. Ask for ideas that fit your budget and city, or test your own.',Plan:'Turn the idea into numbers: costs, margins, break-even and a dated plan.',Source:'Find the materials, machines, partners and advisers a factory depends on.','Sell and buy':'Reach buyers and request quotations, with every message approved by you.'}

export function Home({patch,go}){
  const [q,setQ]=useState(''),[k,setK]=useState(0),[who,setWho]=useState(0)
  useEffect(()=>{const t=setInterval(()=>setK(x=>(x+1)%PH.length),2800);return()=>clearInterval(t)},[])
  const start=v=>{const t=(v||'').trim();if(t)patch({idea:'',pending:t,msgs:[]});go('AI Chat')}
  const mod=n=>MODS2.find(m=>m[1]===n)
  const ranked=OPP.map(o=>[o,o.slice(1).reduce((a,v,i)=>a+v*[3,2,2,2,1][i],0)/9]).sort((a,b)=>b[1]-a[1]).slice(0,6)
  const BOM=[['Wheat flour',40],['Sugar',15],['Edible oil or fat',14],['Desiccated coconut',8]]
  return <div className="hm">
    {/* HERO: headline and search on the left, a sample output on the right */}
    <header className="h-hero"><div className="h-in h-hero-grid">
      <div>
        <span className="h-badge">AI business discovery for India</span>
        <h1>From business idea to reality. Powered by AI.</h1>
        <p className="h-lead">Discover opportunities, research industries, find manufacturers and suppliers, and plan your launch in one workspace.</p>
        <div className="h-search"><input value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==='Enter'&&start(q)} placeholder={PH[k]} aria-label="Describe the business you want to start"/><button className="b" onClick={()=>start(q)}>Ask the AI</button></div>
        <div className="h-try"><span>Try:</span>{PH.slice(1).map(x=><button key={x} onClick={()=>start(x)}>{x}</button>)}</div>
      </div>
      <aside className="h-prev" aria-label="Sample output">
        <div className="h-prev-top"><div><small>Project</small><b>Coconut biscuit brand</b><span>Pune · ₹25 lakh</span></div><em>Sample</em></div>
        <div className="h-prev-kpi"><div><b>25</b>report sections</div><div><b>6</b>machines</div><div><b>10</b>BOM items</div></div>
        <div className="h-prev-sec"><small>Raw materials, share of output</small>{BOM.map(([n,v])=><div key={n} className="h-bar"><span>{n}</span><i><u style={{width:v*2+'%'}}/></i><b>{v}%</b></div>)}</div>
        <div className="h-prev-sec"><small>Supplier record status</small><div className="h-stat">{ST.slice(0,4).map((x,i)=><span key={x} className={i<2?'on':''}>{x}</span>)}</div></div>
        <p>Illustration. Real figures come from your inputs and vendor quotations.</p>
      </aside></div></header>

    <div className="h-band"><div className="h-in"><span>Covers</span><div className="h-scroll">{IND.map(x=><i key={x}>{x}</i>)}</div></div></div>

    {/* PROBLEM: before and after */}
    <section className="h-s"><div className="h-in">
      <div className="h-head"><h2>Starting a business means finding twelve kinds of people</h2><p>Time-consuming, fragmented and expensive. No single platform connected discovery, feasibility, vendors and execution until now.</p></div>
      <div className="h-vs">
        <div className="h-before"><b>Today</b><div className="h-chaos">{PAIN.map((x,i)=><span key={x} style={{'--r':((i*37)%9-4)+'deg'}}>{x}</span>)}</div><p>Twelve searches, twelve conversations, no shared context.</p></div>
        <div className="h-arrow" aria-hidden="true">→</div>
        <div className="h-after"><b>With Ideate to Industry</b><ul>{['One AI consultant that remembers your project','Suppliers, machines and buyers with source and status','Quotations compared side by side','A roadmap you can follow and share'].map(x=><li key={x}>{x}</li>)}</ul><button className="b" onClick={()=>go('AI Chat')}>Start with your idea</button></div>
      </div></div></section>

    {/* MODULES: asymmetric bento */}
    <section className="h-s h-tint"><div className="h-in">
      <div className="h-head"><h2>One workspace from first idea to first order</h2><p>Four stages, eleven tools. Open any of them directly.</p></div>
      <div className="h-bento">{MGROUPS.map(([n,ic,l])=><article key={n} className={'h-tile t-'+slug2(n)}>
        <div className="h-tile-h"><span className="h-ic">{ic}</span><div><h3>{n}</h3><small>{l.length} tools</small></div></div>
        <p>{TILE_TEXT[n]}</p>
        <div className="h-tools">{l.map(x=>{const m=mod(x);return <button key={x} onClick={()=>go(m[3])}><span>{m[0]}</span><span><b>{m[1]}</b><small>{m[2]}</small></span></button>})}</div>
      </article>)}</div></div></section>

    {/* IN ACTION: dark chat window on the left, copy on the right */}
    <section className="h-s"><div className="h-in h-act">
      <div className="h-win" aria-label="Sample conversation"><div className="h-win-bar"><i/><i/><i/><span>AI Business Consultant</span></div>
        <div className="h-win-body">
          <div className="h-msg u">I want to start a coconut biscuit brand in Pune with ₹25 lakh.</div>
          <div className="h-msg a"><b>Understood: coconut biscuits, Pune, about ₹25 lakh.</b><p>Ways to start: own manufacturing, contract, private label or hybrid. Two questions so I can tailor this:</p><ol><li>What monthly output do you want?</li><li>Do you have premises yet?</li></ol></div>
          <div className="h-msg u">raw materials for 3000 kg a month</div>
          <div className="h-msg a"><table><thead><tr><th>Material</th><th>Share</th><th>kg/month</th></tr></thead><tbody><tr><td>Wheat flour</td><td>40%</td><td>1,200</td></tr><tr><td>Sugar</td><td>15%</td><td>450</td></tr><tr><td>Edible fat</td><td>14%</td><td>420</td></tr></tbody></table><small>Illustrative ratios. Prices only from quotations.</small></div>
        </div></div>
      <div><h2>Ask like you would ask a consultant</h2><p className="h-lead2">The reply follows your question. Ask for ideas and you get ranked ideas. Ask for raw materials and you get a table scaled to your output.</p>
        <ul className="h-ck">{ACTION_POINTS.map(x=><li key={x}>{x}</li>)}</ul><button className="b" onClick={()=>go('AI Chat')}>Try the AI chat</button></div>
    </div></section>

    {/* WHO: horizontal selector with a two-column panel */}
    <section className="h-s h-tint"><div className="h-in">
      <div className="h-head"><h2>Who it is for</h2><p>Pick your situation to see how you would use it.</p></div>
      <div className="h-pick" role="tablist">{WHO.map((w,i)=><button key={w[1]} role="tab" aria-selected={who===i} className={who===i?'on':''} onClick={()=>setWho(i)}><span>{w[0]}</span>{w[1]}</button>)}</div>
      <div className="h-who" role="tabpanel"><div><span className="h-ic big">{WHO[who][0]}</span><h3>{WHO[who][1]}</h3><p>{WHO[who][2]}</p><button className="b" onClick={()=>go('AI Chat')}>Start now</button></div>
        <div className="h-week"><small>Your first week</small>{WHOT[who].map((x,i)=><div key={x}><span>Step {i+1}</span>{x}</div>)}</div></div></div></section>

    {/* STEPS: open ledger with a progress rule */}
    <section className="h-s"><div className="h-in">
      <div className="h-head"><h2>From idea to execution in eight steps</h2><p>Every step ends with something you can use.</p></div>
      <div className="h-steps">{HOW.map((x,i)=><div key={i} className="h-step" style={{'--p':(i+1)/8}}><i/><span>{i+1}</span><h3>{x[0]}</h3><p>{x[1]}</p><em>You get: {x[3]}</em></div>)}</div>
      <div className="h-more"><button className="b s" onClick={()=>go('How it works')}>See the full walkthrough</button></div></div></section>

    {/* AGENTS: dark band, roster list */}
    <section className="h-dark"><div className="h-in h-ag">
      <div><h2>Twelve specialised agents, one shared project</h2><p>Each agent has one job. They share the same project context, supplier database and evidence repository, so you never repeat yourself.</p>
        <div className="h-shared">{['Project context','Supplier database','Evidence repository'].map(x=><span key={x}>{x}</span>)}</div></div>
      <ul className="h-roster">{AG.map((a,i)=><li key={a[0]}><span>{AGI[i]}</span><div><b>{a[0]}</b><small>{a[1]}</small></div></li>)}</ul></div></section>

    {/* VERIFIED: status ladder + trust points */}
    <section className="h-s"><div className="h-in h-ver">
      <div><h2>Verified, not guessed</h2><p className="h-lead2">Every record passes a ten-step pipeline and carries a status. A discovered company is never shown as a verified supplier without evidence.</p>
        <ol className="h-ladder">{ST.map((x,i)=><li key={x} className={i>3?'k':i>1?'m':''}><span/><b>{x}</b><small>{['Found by the AI, not yet checked','Appears in a public listing','Contact details checked','An enquiry has been sent','Confirmed as an active supplier','A real quotation is on file'][i]}</small></li>)}</ol></div>
      <div className="h-trust">{TRUST.map(t=><div key={t[1]}><span>{t[0]}</span><b>{t[1]}</b><p>{t[2]}</p></div>)}</div></div></section>

    {/* OPPORTUNITIES: aligned scoreboard */}
    <section className="h-s h-tint"><div className="h-in">
      <div className="h-head"><h2>Explore ideas right now</h2><p>A look at the sample ranking. Open the full page to filter and re-weight the criteria.</p></div>
      <div className="h-board" role="table" aria-label="Sample opportunity ranking"><div className="h-brow h-bh" role="row"><span>#</span><span>Opportunity</span><span>Sector</span><span>Score</span><span>Typical budget</span><span/></div>
        {ranked.map(([o,sc],i)=><button key={o[0]} role="row" className="h-brow" onClick={()=>go('Opportunities')}><span className="rk">{i+1}</span><span className="nm"><b>{o[0]}</b><small>{OINFO[o[0]].why}</small></span><span><Tag>{OCAT[o[0]]}</Tag></span><span className="sc"><i><u style={{width:sc/5*100+'%'}}/></i><b>{sc.toFixed(1)}</b></span><span className="bg">₹{OBUD[o[0]]} lakh</span><span className="go">→</span></button>)}</div>
      <p className="h-note">Sample scores for illustration. Budgets are typical starting points, not quotes.</p></div></section>

    {/* ROADMAP: staircase */}
    <section className="h-s"><div className="h-in">
      <div className="h-head"><h2>Product roadmap</h2><p>Indicative planning estimates, not delivery commitments.</p></div>
      <div className="h-stairs">{PH4.map((p,i)=><div key={i} className={'h-stair s'+i}><small>{p[0]} · {p[3]}</small><h3>{p[1]}</h3><p>{p[2]}</p></div>)}</div></div></section>

    {/* FAQ */}
    <section className="h-s h-tint"><div className="h-in h-faq">
      <div><h2>Frequently asked questions</h2><p className="h-lead2">Straight answers about data, control and numbers.</p><button className="b s" onClick={()=>go('Contact')}>Ask us something else</button></div>
      <Faq items={FAQ}/></div></section>

    <section className="h-cta"><div className="h-in"><div><h2>One idea. One AI platform.</h2><p>Everything required to build a business.</p></div><button className="b" onClick={()=>go('AI Chat')}>Start with your idea</button></div></section>
  </div>
}
const slug2=n=>n.toLowerCase().replace(/[^a-z]+/g,'-')

export function Opportunities({patch,go}){
  const [w,setW]=useState([3,2,2,2,1]),[cat,setCat]=useState('All'),[bud,setBud]=useState(30),[open,setOpen]=useState('')
  const tw=w.reduce((a,b)=>a+b,0)||1
  const rows=OPP.filter(o=>(cat==='All'||OCAT[o[0]]===cat)&&OBUD[o[0]]<=bud).map(o=>[o,o.slice(1).reduce((a,v,i)=>a+v*w[i],0)/tw]).sort((a,b)=>b[1]-a[1])
  return <><PageHead eyebrow="Opportunities" title="Business opportunity discovery" sub="Ranked by transparent weighted criteria. Change the weights and the ranking moves. No profit promises."/>
    <div className="two"><Card><b>Filters</b><div className="fm"><label>Category<select value={cat} onChange={e=>setCat(e.target.value)}>{['All','Food','EV','Energy','Packaging','Recycling','Industrial'].map(c=><option key={c}>{c}</option>)}</select></label>
      <label>Max budget: ₹{bud} lakh<input type="range" min="10" max="100" value={bud} onChange={e=>setBud(+e.target.value)}/></label></div></Card>
    <Card><b>What matters to you? (weights)</b><div className="fm">{CRIT.map(([n,d],i)=><label key={n} title={d}>{n}: {w[i]}<input type="range" min="0" max="5" value={w[i]} onChange={e=>setW(w.map((x,j)=>j===i?+e.target.value:x))}/></label>)}</div>
    <div className="row" style={{marginTop:8}}><button className="b s" onClick={()=>setW([3,2,2,2,1])}>Reset weights</button></div></Card></div>
    <div className="tw"><table><thead><tr><th>#</th><th>Opportunity</th><th>Category</th><th>Score /5</th><th>Typical budget (sample)</th><th></th></tr></thead><tbody>{rows.map(([o,sc],i)=>{const n=o[0],I=OINFO[n],on=open===n;return [
      <tr key={n}><td>{i+1}</td><td><b>{n}</b></td><td><Tag>{OCAT[n]}</Tag></td><td>{sc.toFixed(2)}<div className="bar" style={{width:80,height:6}}><i style={{width:sc/5*100+'%'}}/></div></td><td>~₹{OBUD[n]} lakh</td>
        <td><div className="row"><button className="b s" onClick={()=>setOpen(on?'':n)} aria-expanded={on}>{on?'Hide':'Details'}</button><button className="b s" onClick={()=>{patch({idea:n,pending:`I want to start a business in ${n.toLowerCase()}`,msgs:[]});go('AI Chat')}}>Explore with AI</button></div></td></tr>,
      on&&I&&<tr key={n+'d'}><td colSpan="6" className="dt"><div className="g">{[['Why consider it',I.why],['Typical raw materials',I.mats],['Licences to check',I.lic],['Typical machinery',I.mach],['Main risk',I.risk]].map(([h,t])=><div key={h}><b>{h}</b><div className="mu">{t}</div></div>)}</div></td></tr>]})}</tbody></table></div>
    {!rows.length&&<Card>No sample opportunity matches these filters. Increase the budget or choose All.</Card>}
    <Note>Sample scores for illustration. Production scores should come from cited data. Licence and machinery notes are general starting points; confirm with a qualified consultant.</Note>
    <Card><b>How the score works</b><div className="mu">Each opportunity is rated 1 to 5 on five criteria. Your weights decide how much each criterion counts, and the score is the weighted average.</div><div className="g" style={{marginTop:10}}>{CRIT.map(([n,d])=><div key={n}><b>{n}</b><div className="mu">{d}</div></div>)}</div></Card>
    <CtaBand go={go} t="Do not see your idea?" p="Describe it to the AI consultant and get tailored guidance." b="Ask the AI"/></>
}

export function Pricing({go}){
  const [yr,setYr]=useState(false)
  const price=v=>v===0?'₹0':'₹'+Math.round(v*(yr?.8:1)).toLocaleString('en-IN')
  return <><PageHead eyebrow="Pricing" title="Simple pricing" sub="Start free. Upgrade as your project grows.">
    <div className="seg" role="group" aria-label="Billing period"><button className={yr?'':'on'} onClick={()=>setYr(false)}>Monthly</button><button className={yr?'on':''} onClick={()=>setYr(true)}>Yearly · save 20%</button></div></PageHead>
    <div className="g">{PLANS.map(([n,p,pop,tag,d,f])=><div key={n} className={'card '+(pop?'pop':'')}><b>{n}</b><div className="mu">{tag}</div><div className="big">{price(p)}{p>0&&<small>/mo{n==='Business Enterprise'?'+':''}</small>}</div>{p>0&&yr&&<div className="mu">billed yearly (suggested)</div>}<p className="mu">{d}</p><div className="mu">{f.map(x=><div key={x}>✓ {x}</div>)}</div><br/><button className={'b'+(pop?'':' s')} onClick={()=>go(p>=9999?'Contact':'AI Chat')}>{p>=9999?'Talk to us':p===0?'Start free':'Get started'}</button></div>)}</div>
    <h3 style={{marginTop:28}}>Compare plans</h3>
    <div className="tw"><table className="cmp"><thead><tr><th>Feature</th>{PLANS.map(p=><th key={p[0]}>{p[0]}</th>)}</tr></thead><tbody>{PCMP.map(r=><tr key={r[0]}><td>{r[0]}</td>{r.slice(1).map((c,i)=><td key={i} className={c==='✓'?'yes':c==='—'?'no':''}>{c}</td>)}</tr>)}</tbody></table></div>
    <h3 style={{marginTop:28}}>Optional add-ons</h3><div className="g">{ADDONS.map(a=><Card key={a[1]}><span className="ic">{a[0]}</span><b>{a[1]}</b><div className="mu">{a[2]}</div></Card>)}</div>
    <h3 style={{marginTop:28}}>Pricing questions</h3><Faq items={PFAQ}/>
    <Note>Prices are suggestions; payments are not connected. Paid placements stay separate from organic relevance and verification rankings.</Note>
    <CtaBand go={go} t="Not sure which plan fits?" p="Tell us about your project and we will help you choose." b="Contact us" to="Contact"/></>
}

export function HowItWorks({go}){
  return <><PageHead eyebrow="How it works" title="From idea to execution in 8 steps" sub="A guided journey where the AI does the research and you make the decisions."/>
    <div className="stp">{HOW.map((x,i)=><Card key={i} className="sr"><div className="n">{i+1}</div><div><b>{x[0]}</b><div className="mu">{x[1]}</div><ul>{x[2].map(b=><li key={b}>{b}</li>)}</ul><Tag c="k">You get: {x[3]}</Tag></div></Card>)}</div>
    <h3 style={{marginTop:28}}>Example journey</h3><Card><div className="ex">{EXAMPLE.map(([a,b],i)=><div key={a}><span className="tag">{i+1}. {a}</span><div className="mu">{b}</div></div>)}</div><div className="mu" style={{marginTop:8}}>Sample scenario for illustration. Your results depend on your inputs.</div></Card>
    <h3 style={{marginTop:28}}>You stay in control</h3><div className="g">{GUARD.map(g=><Card key={g[1]}><span className="ic">{g[0]}</span><b>{g[1]}</b><div className="mu">{g[2]}</div></Card>)}</div>
    <h3 style={{marginTop:28}}>Data pipeline</h3><Card><div>{['Data extraction','Company identification','Duplicate detection','Contact validation','Website validation','Category classification','Geographic classification','Source attribution','Confidence scoring','Last-verified timestamp'].map((x,i)=><Tag key={x}>{i+1}. {x}</Tag>)}</div><div className="mu">Data comes from official APIs, licensed databases, permitted directories, vendor-submitted information and direct verification. No unrestricted scraping.</div></Card>
    <CtaBand go={go}/></>
}

export function About({go}){
  return <><PageHead eyebrow="About us" title="Making it as simple to start a business as describing an idea" sub={`Ideate to Industry is being built by ${COMPANY.name}. India first, global next.`}/>
    <div className="two"><Card><h3>Our mission</h3><p>To help anyone with a business idea reach their first order, by giving them one AI platform for discovery, research, vendors, procurement and execution.</p></Card><Card><h3>Our vision</h3><p className="mu" style={{fontSize:15}}>An AI-powered business execution ecosystem that begins as an advisor and grows into the place where Indian businesses are planned, sourced and launched.</p></Card></div>
    <h3 style={{marginTop:24}}>The problem we are solving</h3><Card>{PROBLEMS.map(p=><div key={p} className="mu" style={{fontSize:14.5,padding:'3px 0'}}>• {p}</div>)}<p style={{marginBottom:0}}>There was no single platform connecting discovery, feasibility, vendors, procurement and execution. That is what we are building.</p></Card>
    <h3 style={{marginTop:24}}>What we are building</h3><div className="g">{ABOUT_PILLARS.map(a=><Card key={a[1]}><span className="ic">{a[0]}</span><b>{a[1]}</b><div className="mu">{a[2]}</div></Card>)}</div>
    <h3 style={{marginTop:24}}>What we stand for</h3><div className="g">{VALUES.map(v=><Card key={v[0]}><b>{v[0]}</b><div className="mu">{v[1]}</div></Card>)}</div>
    <h3 style={{marginTop:24}}>Where we are going</h3><div className="tl">{PH4.map((p,i)=><div key={i} className="t"><div className="n">{i+1}</div><b>{p[1]}</b><div className="mu">{p[2]}</div></div>)}</div><Note>Indicative planning estimates, not delivery commitments.</Note>
    <Card><b>Company</b><div className="mu">{COMPANY.name} · Founder: {COMPANY.founder}</div><div className="row" style={{marginTop:10}}><button className="b" onClick={()=>go('Directors')}>Meet the directors</button><button className="b s" onClick={()=>go('Contact')}>Get in touch</button></div></Card></>
}

const ini=n=>n.split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase()
export function Directors({go}){
  return <><PageHead eyebrow="Leadership" title="Directors and governance" sub="The people accountable for how Ideate to Industry is built and run."/>
    {DIRECTORS.map(d=><Card key={d.n} className="dir"><div className="av">{ini(d.n)}</div><div><h3>{d.n}</h3><Tag>{d.r}</Tag><div className="mu">{d.co}</div><p>{d.bio}</p><div>{d.focus.map(f=><Tag key={f} c="k">{f}</Tag>)}</div></div></Card>)}
    <h3 style={{marginTop:24}}>Advisory seats we are building</h3><p className="mu">We are assembling advisors in the areas that matter most to the platform.</p>
    <div className="g">{OPENSEATS.map(o=><Card key={o[1]}><span className="ic">{o[0]}</span><b>{o[1]}</b><div className="mu">{o[2]}</div><Tag c="w">Seat open</Tag></Card>)}</div>
    <h3 style={{marginTop:24}}>How we govern the platform</h3><div className="g">{GOVERN.map(g=><Card key={g[0]}><b>{g[0]}</b><div className="mu">{g[1]}</div></Card>)}</div>
    <CtaBand go={go} t="Interested in advising or partnering?" p="We would like to hear from industry, technology and finance professionals." b="Contact us" to="Contact"/></>
}

const E0={name:'',email:'',phone:'',role:ROLES[0],company:'',msg:''}
export function Contact(){
  const [f,setF]=useState(E0),[er,setEr]=useState({}),[res,setRes]=useState(''),[busy,setBusy]=useState(false)
  const set=k=>e=>setF({...f,[k]:e.target.value})
  const submit=async()=>{
    const e={};if(f.name.trim().length<2)e.name='Please enter your name';if(!/^\S+@\S+\.\S+$/.test(f.email))e.email='Enter a valid email';if(f.msg.trim().length<10)e.msg='Please write at least 10 characters'
    setEr(e);if(Object.keys(e).length)return
    setBusy(true);const lead={...f,at:new Date().toISOString()}
    try{const L=JSON.parse(localStorage.getItem('iti-leads')||'[]');localStorage.setItem('iti-leads',JSON.stringify([...L,lead].slice(-50)))}catch{}
    try{const r=await fetch('/api/contact',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(lead)});if(!r.ok)throw 0;setRes('ok')}catch{setRes('local')}
    setBusy(false);setF(E0)
  }
  const ch=[['✉️','Email',CONTACT.email,'mailto:'+CONTACT.email],['📞','Phone',CONTACT.phone,'tel:'+CONTACT.phone],['💬','WhatsApp',CONTACT.whatsapp,'https://wa.me/'+String(CONTACT.whatsapp).replace(/\D/g,'')],['📍','Address',CONTACT.address],['🕘','Hours',CONTACT.hours]].filter(c=>c[2])
  return <><PageHead eyebrow="Contact" title="Let us talk" sub="Tell us what you are building, or how you would like to work with us."/>
    <div className="g">{REACH.map(r=><Card key={r[1]} className="mc" onClick={()=>setF({...f,role:ROLES[[0,1,3,4][REACH.indexOf(r)]],msg:f.msg||r[1]+'. '})}><span className="ic">{r[0]}</span><b>{r[1]}</b><div className="mu">{r[2]}</div></Card>)}</div>
    <div className="two" style={{marginTop:18}}>
      <Card><h3>Send us a message</h3>
        {res?<div className={'note '+(res==='ok'?'okn':'')}>{res==='ok'?'Thank you. Your message has been received.':'Your message is saved in this browser. The contact server is not running, so it has not been sent yet.'}<br/><button className="b s" style={{marginTop:8}} onClick={()=>setRes('')}>Send another</button></div>:<>
        <div className="fm"><label>Name *<input value={f.name} onChange={set('name')} autoComplete="name"/>{er.name&&<span className="er">{er.name}</span>}</label>
          <label>Email *<input type="email" value={f.email} onChange={set('email')} autoComplete="email"/>{er.email&&<span className="er">{er.email}</span>}</label>
          <label>Phone<input type="tel" value={f.phone} onChange={set('phone')} autoComplete="tel"/></label>
          <label>Company<input value={f.company} onChange={set('company')} autoComplete="organization"/></label>
          <label>I am a<select value={f.role} onChange={set('role')}>{ROLES.map(r=><option key={r}>{r}</option>)}</select></label></div>
        <label style={{marginTop:10}}>Message *<textarea rows="5" value={f.msg} onChange={set('msg')}/>{er.msg&&<span className="er">{er.msg}</span>}</label>
        <div className="row" style={{marginTop:10}}><button className="b" disabled={busy} onClick={submit}>{busy?'Sending…':'Send message'}</button></div></>}
      </Card>
      <div><Card><h3>Reach us directly</h3>{ch.length?ch.map(c=><div key={c[1]} className="cr"><span className="ic" style={{margin:0}}>{c[0]}</span><div><b>{c[1]}</b><div className="mu">{c[3]?<a href={c[3]}>{c[2]}</a>:c[2]}</div></div></div>):<div className="mu">Direct contact details will appear here once added. For now, please use the form.</div>}<div className="mu" style={{marginTop:8}}>{COMPANY.name}</div></Card>
      <Card><h3>Before you write</h3><div className="mu">Starting a business? The AI consultant can answer most first questions right away.</div></Card></div></div>
    <h3 style={{marginTop:24}}>Quick answers</h3><Faq items={FAQ.slice(0,4)}/></>
}

export function Directories({go}){
  const [q,setQ]=useState('')
  const list=DIRS.filter(d=>(d[1]+DIRDESC[d[1]]).toLowerCase().includes(q.toLowerCase()))
  return <><PageHead eyebrow="Directories" title="Directories" sub="Browse by category. Sample data until verified sources are connected."/>
    <Card><label>Search directories<input value={q} onChange={e=>setQ(e.target.value)} placeholder="e.g. machinery"/></label></Card>
    <div className="g" style={{marginTop:12}}>{list.map(d=><div key={d[1]} role="button" tabIndex={0} onKeyDown={e=>e.key==='Enter'&&go(d[2])} className="card mc" onClick={()=>go(d[2])}><span className="ic">{d[0]}</span><b>{d[1]}</b><div className="mu">{DIRDESC[d[1]]}</div><br/><Tag>Open in the app →</Tag></div>)}</div>
    {!list.length&&<Card>No directory matches your search.</Card>}
    <Note>Every record shows its source, status and last-verified date. Nothing is shown as verified without evidence.</Note>
    <Card><b>Want to be listed?</b><div className="mu">Suppliers, manufacturers and consultants can ask to be listed. Listings are verified before they are marked verified.</div><div style={{marginTop:10}}><button className="b" onClick={()=>go('Contact')}>Request a listing</button></div></Card></>
}
