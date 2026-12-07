import {localReply} from './localAI'
// Sends the whole conversation to the server, which holds the system prompt and API key.
export async function ask(input,idea,opts={}){
  const chat=!!opts.chat
  if(typeof input==='string'&&!opts.raw){
    if(!(idea||'').trim())throw new Error('Add your project idea first (Overview screen or AI Chat).')
    input=`Business idea: ${idea}\n\n${input}`
  }
  const msgs=(typeof input==='string'?[{role:'user',content:input}]:input).filter(x=>x.content&&x.content!=='…').map(x=>({role:x.role,content:x.content}))
  const r=await fetch('/api/ai',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({messages:msgs,project:idea||'',chat})})
  const j=await r.json().catch(()=>({}))
  if(!r.ok)throw new Error(j.error||('server error '+r.status))
  return j.text
}
// Chat: live AI when the server is up, otherwise the built-in guide.
export async function chatReply(msgs,idea,pid,brief){
  try{
    if(pid){
      const r=await fetch('/api/agents/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({projectId:pid,messages:msgs.filter(x=>x.content&&x.content!=='…').map(x=>({role:x.role,content:x.content})),brief})})
      const j=await r.json().catch(()=>({}))
      if(r.ok)return {text:j.text,chips:j.chips||[],actions:[],live:true,agents:j.agents||[],routedBy:j.routedBy}
      if(r.status!==404)throw new Error(j.error||('server error '+r.status))
    }
  }catch(e){return {...localReply(msgs),live:false,why:e.message}}
  try{
    const raw=await ask(msgs,idea,{raw:true,chat:true})
    const m=raw.match(/<<\s*CHIPS:([^>]*)>>\s*$/i)
    const chips=m?m[1].split('|').map(x=>x.trim()).filter(Boolean).slice(0,3):[]
    return {text:raw.replace(/<<\s*CHIPS:[^>]*>>\s*$/i,'').trim(),chips,actions:[],live:true}
  }
  catch(e){return {...localReply(msgs),live:false,why:e.message}}
}
export async function aiStatus(){try{const r=await fetch('/api/health');const j=await r.json();return j.ai?'live':'nokey'}catch{return 'off'}}
export const parseJSON=t=>{
  const s=t.replace(/```json|```/g,'').trim(),i=s.search(/[[{]/)
  if(i<0)throw new Error('AI did not return structured data')
  const open=s[i],close=open==='['?']':'}',j=s.lastIndexOf(close)
  try{return JSON.parse(s.slice(i,j+1))}catch{throw new Error('AI returned data in an unexpected format. Try again.')}
}
