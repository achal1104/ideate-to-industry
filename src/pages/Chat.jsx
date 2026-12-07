import {useEffect,useMemo,useRef,useState} from 'react'
import {Md} from '../ui'
import {Ic} from '../icons.jsx'
import {chatReply,aiStatus} from '../ai'
import {extract,fmtL,LABEL,MISSING} from '../brief'

const START=[
  ['bulb','Suggest a manufacturing business under ₹20 lakh'],
  ['factory','I want to start a coconut biscuit brand in Pune with ₹25 lakh'],
  ['gear','Discover EV component manufacturing opportunities'],
  ['trend','Find products India imports that I can manufacture locally'],
  ['flag','Search franchise opportunities for a small investment'],
  ['target','Suggest businesses with export opportunities'],
  ['clip','What machinery do I need for solar junction boxes?'],
  ['shield','Explain licences for a food manufacturing unit']]
const STAT={live:['ok','Live AI connected'],nokey:['wn','Built-in guide · API key missing on the server'],off:['wn','Built-in guide · AI server not running (npm run server)'],'':['','Checking connection…']}
const SLOT_ORDER=['product','budget','city','scale','premises','model','customers']
const show=(k,v)=>k==='budget'?fmtL(v):k==='scale'?v.label:v

function Copy({text}){
  const [ok,setOk]=useState(false)
  return <button className="cp" title="Copy answer" aria-label="Copy answer" onClick={async()=>{try{await navigator.clipboard.writeText(text);setOk(true);setTimeout(()=>setOk(false),1400)}catch{}}}>{ok?'Copied':'Copy'}</button>
}

export function Chat({s,patch,go}){
  const [t,setT]=useState(''),[busy,setBusy]=useState(false),[stat,setStat]=useState(''),list=useRef(),box=useRef(),sent=useRef(false),stick=useRef(true)
  useEffect(()=>{aiStatus().then(setStat)},[])
  // Scroll only the message list (never the page). New answer: show its top; user message / typing: go to bottom.
  useEffect(()=>{const el=list.current;if(!el)return;const n=s.msgs.length,l=s.msgs[n-1]
    if(l?.role==='assistant'&&!busy){const row=el.querySelector('[data-i="'+(n-1)+'"]');if(row){el.scrollTo({top:Math.max(0,row.offsetTop-14),behavior:'smooth'});return}}
    if(stick.current||l?.role==='user')el.scrollTo({top:el.scrollHeight,behavior:'smooth'})},[s.msgs.length,busy])
  const onScroll=()=>{const el=list.current;if(el)stick.current=el.scrollHeight-el.scrollTop-el.clientHeight<140}
  useEffect(()=>{const el=box.current;if(el){el.style.height='auto';el.style.height=Math.min(el.scrollHeight,160)+'px'}},[t])
  const brief=useMemo(()=>extract(s.msgs.filter(m=>m.role==='user').map(m=>m.content)),[s.msgs])
  const send=async text=>{
    text=(text||'').trim();if(!text||busy)return
    const msgs=[...s.msgs,{role:'user',content:text}]
    const b=extract(msgs.filter(m=>m.role==='user').map(m=>m.content))
    const idea=b.product?`${b.product}${b.city?' in '+b.city:''}${b.budget!=null?', '+fmtL(b.budget):''}`:s.idea
    patch({msgs,idea});setT('');setBusy(true)
    const r=await chatReply(msgs,idea,s.pid,b)
    if(r.live)setStat('live');else setStat(/KEY/.test(r.why||'')?'nokey':'off')
    patch({msgs:[...msgs,{role:'assistant',content:r.text,actions:r.actions||[],chips:r.chips||[],live:r.live,agents:r.agents||[]}]});setBusy(false)
  }
  useEffect(()=>{if(s.pending&&!sent.current){sent.current=true;const p=s.pending;patch({pending:''});send(p)}},[])
  const last=s.msgs[s.msgs.length-1],[k,msg]=STAT[stat]||STAT.off
  const filled=SLOT_ORDER.filter(x=>brief[x]).length
  const missing=SLOT_ORDER.filter(x=>!brief[x]&&x!=='product')
  return <div className="cwrap">
    <div className="chead"><div><h2>AI Business Consultant</h2><div className="mu">Ask anything. The answer follows what you ask.</div></div><div className={'cs '+k}><i/>{msg}</div></div>
    <div className="cgrid">
      <section className="chatbox card" aria-label="Conversation">
        <div className="msgs" ref={list} onScroll={onScroll}>
          {!s.msgs.length&&<div className="welcome"><div className="wl-ic">◆</div><b>What do you want to build?</b>
            <div className="mu">Describe a business, ask for ideas, or ask one specific question. I read what you type and answer that.</div>
            <div className="starts">{START.map(([i,x])=><button key={x} onClick={()=>send(x)}><span><Ic n={i} s={18}/></span>{x}</button>)}</div></div>}
          {s.msgs.map((m,i)=>m.role==='user'
            ?<div key={i} data-i={i} className="row-u"><div className="ai u">{m.content}</div></div>
            :<div key={i} data-i={i} className="row-a"><span className="av" aria-hidden="true">◆</span><div className="ai a"><Md text={m.content}/>
              {m.agents?.length>0&&<div className="agt" aria-label="Agents that answered">{m.agents.map(a=><span key={a.id} className="tag" title="Specialist agent. Output is an AI estimate, not verified.">{a.icon} {a.name}</span>)}</div>}
              <div className="mf">{m.live===false&&<span className="tag w" title="Answered by the built-in guide. Figures are estimates.">Built-in guide</span>}<Copy text={m.content}/></div>
              {i===s.msgs.length-1&&m.actions?.length>0&&<div className="row" style={{marginTop:8}}>{m.actions.map(a=><button key={a.l} className="b s" onClick={()=>go(a.to)}>{a.l}</button>)}</div>}</div></div>)}
          {busy&&<div className="row-a"><span className="av" aria-hidden="true">◆</span><div className="ai a typing" aria-label="AI is writing"><i/><i/><i/></div></div>}
          {!busy&&last?.role==='assistant'&&last.chips?.length>0&&<div className="cchips">{last.chips.map(c=><button key={c} className="b s" onClick={()=>send(c)}>{c}</button>)}</div>}
          </div>
        <div className="cin"><textarea ref={box} rows="1" value={t} onChange={e=>setT(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send(t)}}} placeholder="Type your idea or question…" aria-label="Message"/>
          <button className="b" disabled={busy||!t.trim()} onClick={()=>send(t)}>Send</button></div>
        <div className="cfoot mu">Enter to send · Shift+Enter for a new line · Figures are estimates. No suppliers or prices are invented.</div>
      </section>
      <aside className="brief card" aria-label="Project brief">
        <div className="bh"><b>Project brief</b><span className="mu">{filled} of {SLOT_ORDER.length} known</span></div>
        <div className="bar" aria-hidden="true"><i style={{width:filled/SLOT_ORDER.length*100+'%'}}/></div>
        <dl>{SLOT_ORDER.map(x=><div key={x} className={brief[x]?'on':''}><dt>{LABEL[x]}</dt><dd>{brief[x]?show(x,brief[x]):<span className="mu">Not shared yet</span>}</dd></div>)}</dl>
        {s.msgs.length>0&&missing.length>0&&<div className="bn"><b>Still useful to know</b><div className="mu">{MISSING[missing[0]]}</div></div>}
        <div className="bb"><button className="b" disabled={busy||!s.msgs.length} onClick={()=>send('Generate the full business report for my project. List your assumptions first.')}>Generate full report</button>
          <button className="b s" disabled={busy||!s.msgs.length} onClick={()=>{patch({msgs:[],idea:''})}}>New chat</button></div>
      </aside>
    </div></div>
}
