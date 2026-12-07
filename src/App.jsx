import {useEffect,useRef,useState} from 'react'
import {useProject} from './store'
import {Home,Opportunities,Pricing,HowItWorks,About,Directors,Contact,Directories} from './pages/Site.jsx'
import * as P from './pages/AppPages.jsx'
import * as X from './pages/Extra.jsx'
import * as Y from './pages/Public.jsx'
import * as Z from './pages/Auth.jsx'
import * as W from './pages/Site2.jsx'
import * as D from './pages/Dash.jsx'
import {COMPANY,CONTACT} from './data'
import {Ic,ICO} from './icons.jsx'

const SITE={Home,Opportunities,Directories,'How it works':HowItWorks,Pricing,About,Directors,Contact,'Sign in':Z.SignIn,'Discover Businesses':Y.Discover,'AI Business Planner':Y.Planner,'Manufacturing Opportunities':Y.MfgOpps,'Product & Component Discovery':Y.Components,'Suppliers Directory':Y.SuppliersDir,'Manufacturers Directory':Y.MfrDir,'Raw Materials Directory':Y.RawDir,'Machinery Directory':Y.MacDir,'Business Consultants':Y.ConDir,'Potential Buyers':Y.BuyDir}
Object.assign(SITE,{Home:W.Home2,About:W.About2,Contact:W.Contact2,Opportunities:W.Opportunities2,Directories:W.Directories2,'How it works':W.HowItWorks2})
const GROUPS={
  Dashboard:[['Overview','📊',D.Overview],['My Ideas','💡',D.MyIdeas],['Market Research','📈',D.MarketResearch],['AI Chat','🧠',P.Chat],['Report','📄',D.Report],['Financials','🧮',D.Financials],['Suppliers','🔎',D.Suppliers],['Manufacturers','🏭',D.Manufacturers],['Raw Materials','🧾',D.RawMaterials],['Machinery','⚙️',D.Machinery],['Consultants','🧑‍💼',D.Consultants],['Buyers & CRM','🛒',D.Buyers],['Procurement Agent','🤝',D.Procurement],['Quotations','💬',D.Quotations],['My Vendors','🤝',D.MyVendors],['Vendor CRM','🗂️',D.VendorCRM],['Roadmap','✅',D.Roadmap],['Documents','📁',D.Documents],['Notifications','🔔',D.Notifications],['Settings','⚙️',D.Settings]],
  Admin:[['Users','👥',X.AdminUsers],['Categories','🏷️',X.AdminCategories],['Supplier DB','🗃️',X.AdminSuppliers],['Manufacturer DB','🏭',X.AdminMfr],['AI Models','🧬',X.AdminModels],['AI Usage','🧠',X.AdminAI],['Comm Logs','📨',X.AdminComms],['Quote Monitor','🔍',X.AdminQuotes],['Subscriptions','💳',X.AdminBilling],['Payments & Invoices','🧾',X.AdminPay],['API Keys','🔑',X.AdminAPI],['Analytics','📊',X.AdminAnalytics],['Data Sources','🗄️',P.DataSources],['Verification','🛡️',P.Verification],['Compliance & Audit','📜',P.Compliance],['Metrics','📈',P.Metrics]],
  Platform:[['AI Agents','🤖',P.Agents],['Architecture','🧱',P.Architecture],['Build Plan','🗓️',P.BuildPlan]]}
const APP=Object.fromEntries(Object.values(GROUPS).flat().map(([n,i,C])=>[n,{i,C}]))
const GOF=Object.fromEntries(Object.entries(GROUPS).flatMap(([g,it])=>it.map(x=>[x[0],g])))
const hue=n=>[...n].reduce((h,c)=>(h*31+c.charCodeAt(0))%360,7)
const ALL=[...Object.keys(SITE),...Object.keys(APP)]
const slug=n=>n.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
const fromHash=()=>ALL.find(n=>slug(n)===location.hash.slice(1))||'Home'
const FOOT=[['Platform',['Opportunities','Directories','How it works','Pricing']],['Company',['About','Directors','Contact']],['Open the app',['AI Chat','Report','Suppliers','Roadmap']]]

const getTheme=()=>{try{const t=localStorage.getItem('iti-theme');if(t)return t}catch{}return 'light'}
export default function App(){
  const [s,patch]=useProject(),[page,setPage]=useState(fromHash),[menu,setMenu]=useState(false),[theme,setTheme]=useState(getTheme),[top,setTop]=useState(false),bar_=useRef()
  const toTop=()=>{window.scrollTo(0,0);document.querySelector('main')?.scrollTo(0,0)}
  const go=p=>{setMenu(false);if(slug(p)===location.hash.slice(1)){toTop()}else location.hash=slug(p)}
  useEffect(()=>{const f=()=>{setPage(fromHash());setMenu(false);toTop()};addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[])
  useEffect(()=>{document.documentElement.dataset.theme=theme;try{localStorage.setItem('iti-theme',theme)}catch{}},[theme])
  useEffect(()=>{document.title=(page==='Home'?'':page+' · ')+'Ideate to Industry – AI Business Discovery & Execution Platform'},[page])
  const isSite=!!SITE[page]
  useEffect(()=>{document.documentElement.classList.toggle('in-app',!isSite);return()=>document.documentElement.classList.remove('in-app')},[isSite])
  useEffect(()=>{if(!isSite)return;let raf=0;const f=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{const h=document.documentElement;if(bar_.current)bar_.current.style.width=h.scrollTop/((h.scrollHeight-h.clientHeight)||1)*100+'%';setTop(h.scrollTop>600)})};f();addEventListener('scroll',f,{passive:true});return()=>{cancelAnimationFrame(raf);removeEventListener('scroll',f)}},[isSite,page])
  const toggle=<button className="tt" onClick={()=>setTheme(t=>t==='dark'?'light':'dark')} aria-label="Toggle light and dark theme">{theme==='dark'?'☀️':'🌙'}</button>
  const props={s,patch,go}
  const bar=isSite?<div className="sp" ref={bar_}/>:null
  if(SITE[page]){const C=SITE[page];const L=p=><a key={p} href={'#'+slug(p)} className={p===page?'on':''} onClick={e=>{e.preventDefault();go(p)}}>{p}</a>;return <>{bar}
    <header className={'sh'+(menu?' open':'')}><div className="logo" onClick={()=>go('Home')} role="link" tabIndex={0} onKeyDown={e=>e.key==='Enter'&&go('Home')}>Ideate to Industry</div>
      <nav className="sl" aria-label="Main">{L('Home')}<div className="x-dd"><button type="button" aria-haspopup="true">Discover ▾</button><div className="x-pn">{Y.HID.map(L)}</div></div>{['Opportunities','How it works','Pricing','About','Contact','Sign in'].map(L)}</nav>
      <div className="sa">{toggle}<button className="b" onClick={()=>go('AI Chat')}>Open app</button><button className="mn" aria-label="Menu" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?'✕':'☰'}</button></div></header>
    <div key={page} className="pgwrap">{page==='Home'||page==='Sign in'||page==='Contact'?<C {...props}/>:<div className="sec"><C {...props}/></div>}</div>
    <footer className="ftr"><div className="ftr-in"><div className="ftr-brand"><div className="logo">Ideate to Industry</div><p>From business idea to reality, powered by AI. India first, global next.</p>{CONTACT.email&&<a href={'mailto:'+CONTACT.email}>{CONTACT.email}</a>}<button className="b" onClick={()=>go('AI Chat')}>Start with your idea</button></div>
      {[...FOOT,['Discover',Y.HID]].map(([h,l])=><nav key={h} className={'ftr-col'+(h==='Discover'?' wide':'')} aria-label={h}><b>{h}</b>{l.map(x=><a key={x} href={'#'+slug(x)} onClick={e=>{e.preventDefault();go(x)}}>{x}</a>)}</nav>)}</div>
      <div className="ftr-bt"><span>© {new Date().getFullYear()} {COMPANY.name}</span><span>Prototype: supplier and buyer data is sample data until verified sources are connected.</span></div></footer>
    {top&&<button className="up" aria-label="Back to top" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}>↑</button>}</>}
  const Cur=APP[page].C
  return <>{bar}<div className="top"><div className="logo" onClick={()=>go('Home')} role="link" tabIndex={0}>Ideate to Industry</div><div className="mu pj">Project: {s.idea||'none yet'}</div>{toggle}</div>
    <div className="app"><nav className="side" aria-label="App"><button onClick={()=>go('Home')}>← Back to website</button>
      {Object.entries(GROUPS).map(([g,items])=><div key={g}><h6>{g}</h6>{items.map(([n,i])=><button key={n} className={n===page?'on':''} onClick={()=>go(n)}><span className="nv"><Ic n={ICO[n]||'layers'} s={18}/></span>{n}</button>)}</div>)}</nav>
      <main key={page} className={page==='AI Chat'?'fill':''}><div className="mi">{page!=='AI Chat'&&<div className={'pbn g-'+GOF[page]} style={{'--h':hue(page)}}><span className="pbi"><Ic n={ICO[page]||'layers'} s={26}/></span><div><small>{GOF[page]}</small><h1>{page}</h1></div></div>}<div className="pbody"><Cur {...props}/></div></div></main></div></>
}
