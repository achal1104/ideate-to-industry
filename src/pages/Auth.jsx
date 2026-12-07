import {useEffect,useState} from 'react'
import {Card,Tag,Note,Table} from '../ui'
import {api,getTok} from '../api'
const inp={padding:9,border:'1px solid var(--bd)',borderRadius:9,background:'var(--card)',color:'var(--tx)',font:'inherit'}
const PTS=[['Pick up where you left off','Your ideas, reports and vendor shortlists are saved to your workspace.'],['You approve every step','No enquiry, order or payment happens without your explicit approval.'],['Evidence on every record','Suppliers show their source, status and last-verified date.']]
const friendly=m=>/failed to fetch|networkerror|Request failed \((404|5\d\d)\)/i.test(m)?'Cannot reach the server. Start it with "npm run server" and try again.':m
export function SignIn({go}){
  const [reg,setReg]=useState(false),[m,setM]=useState('email'),[f,setF]=useState({email:'',password:'',name:'',company:''}),[err,setErr]=useState(''),[busy,setBusy]=useState(false),[user,setUser]=useState(null),u=k=>e=>setF({...f,[k]:e.target.value})
  useEffect(()=>{if(getTok())api('/me').then(setUser).catch(()=>{try{localStorage.removeItem('iti_tok')}catch{}})},[])
  const submit=async e=>{e.preventDefault();setErr('')
    if(reg&&!f.name.trim())return setErr('Enter your name.')
    if(!/^\S+@\S+\.\S+$/.test(f.email))return setErr('Enter a valid email address.')
    if(f.password.length<8)return setErr('Password needs at least 8 characters.')
    setBusy(true);try{const r=await api(reg?'/auth/register':'/auth/login',{method:'POST',body:f});localStorage.setItem('iti_tok',r.token);setUser(r.user)}catch(x){setErr(friendly(x.message||'Something went wrong.'))}finally{setBusy(false)}}
  const out=()=>{try{localStorage.removeItem('iti_tok')}catch{}setUser(null)}
  return <div className="au"><aside className="au-side"><h1>{user?'Welcome back':reg?'Start your first project':'Sign in to your workspace'}</h1><p>From business idea to reality, with an AI team that researches and a founder who decides.</p>
    <ul>{PTS.map(p=><li key={p[0]}><b>{p[0]}</b><span>{p[1]}</span></li>)}</ul></aside>
    <div className="au-main"><div className="au-card">{user?<>
      <h2>Signed in</h2><p className="mu">{user.name||user.email}<br/>{user.email}</p>
      <div className="row"><button className="b" onClick={()=>go('Overview')}>Open dashboard</button><button className="b s" onClick={()=>go('My Vendors')}>My vendors</button><button className="b s" onClick={out}>Sign out</button></div></>:<>
      <div className="au-seg" role="tablist"><button role="tab" aria-selected={!reg} className={!reg?'on':''} onClick={()=>{setReg(false);setErr('')}}>Sign in</button><button role="tab" aria-selected={reg} className={reg?'on':''} onClick={()=>{setReg(true);setErr('')}}>Create account</button></div>
      <div className="au-m">{[['email','Email'],['google','Google'],['otp','Mobile OTP']].map(x=><button key={x[0]} type="button" className={m===x[0]?'on':''} onClick={()=>setM(x[0])}>{x[1]}</button>)}</div>
      {m==='email'?<form onSubmit={submit} noValidate>
        {reg&&<><label>Your name<input autoComplete="name" value={f.name} onChange={u('name')}/></label><label>Company name (optional)<input autoComplete="organization" value={f.company} onChange={u('company')}/></label></>}
        <label>Email<input type="email" autoComplete="email" value={f.email} onChange={u('email')}/></label>
        <label>Password<input type="password" autoComplete={reg?'new-password':'current-password'} placeholder="At least 8 characters" value={f.password} onChange={u('password')}/></label>
        {err&&<div className="au-er" role="alert">{err}</div>}
        <button className="b au-go" disabled={busy}>{busy?'Please wait…':reg?'Create account':'Sign in'}</button></form>
      :<div className="au-off"><b>{m==='google'?'Google sign-in':'Mobile OTP'} is not connected yet</b><p className="mu">{m==='google'?'It needs a Google OAuth client ID.':'It needs an SMS provider.'} Until then, use email and password.</p><button className="b s" onClick={()=>setM('email')}>Use email instead</button></div>}
      <p className="mu au-ft">{reg?'Already have an account?':'New here?'} <a href="#" onClick={e=>{e.preventDefault();setReg(!reg);setErr('')}}>{reg?'Sign in':'Create an account'}</a></p></>}</div></div></div>
}
export function MyVendors({go}){
  const [rows,setRows]=useState([]),[err,setErr]=useState(''),[f,setF]=useState({name:'',product:'',state:'',email:''}),u=k=>e=>setF({...f,[k]:e.target.value})
  const load=()=>api('/suppliers').then(setRows).catch(e=>setErr(e.message))
  useEffect(()=>{if(getTok())load();else setErr('Sign in to save vendors.')},[])
  const add=async()=>{try{await api('/suppliers',{method:'POST',body:{...f,source:'Added by user'}});setF({name:'',product:'',state:'',email:''});setErr('');load()}catch(e){setErr(e.message)}}
  return <><h2>My vendors</h2><p className="mu">Vendors you add are saved to your account as "User-submitted". They are not verified until you record evidence.</p>
    <Card><div className="row" style={{flexWrap:'wrap',gap:8}}><input style={inp} placeholder="Company name" value={f.name} onChange={u('name')}/><input style={inp} placeholder="Product" value={f.product} onChange={u('product')}/><input style={inp} placeholder="State" value={f.state} onChange={u('state')}/><input style={inp} placeholder="Official email" value={f.email} onChange={u('email')}/><button className="b" onClick={add}>Add vendor</button></div></Card>
    {err&&<Note>{err} {!getTok()&&<a href="#" onClick={e=>{e.preventDefault();go('Sign in')}}>Go to sign in</a>}</Note>}
    {rows.length>0&&<Table head={['Company','Product','State','Status']} rows={rows.map(r=>[r.name,r.product||'—',r.state||'—',<Tag key={r.id}>{r.status}</Tag>])}/>}</>
}
