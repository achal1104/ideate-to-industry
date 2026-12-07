export const getTok=()=>{try{return localStorage.getItem('iti_tok')}catch{return null}}
export async function api(path,opts={}){
  const t=getTok(),r=await fetch('/api'+path,{method:opts.method||'GET',headers:{'content-type':'application/json',...(t?{authorization:'Bearer '+t}:{})},body:opts.body?JSON.stringify(opts.body):undefined})
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Request failed ('+r.status+')');return j
}
