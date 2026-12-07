// Accounts, projects, supplier records (with status ladder), enquiry drafts with explicit approval, audit log.
import crypto from 'node:crypto'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {db,audit} from './db.js'
const here=path.dirname(fileURLToPath(import.meta.url)),SF=path.join(here,'data','secret')
const SECRET=process.env.AUTH_SECRET||(existsSync(SF)?readFileSync(SF,'utf8'):(()=>{const s=crypto.randomBytes(32).toString('hex');writeFileSync(SF,s,{mode:0o600});return s})())
export const LADDER=['User-submitted','AI-discovered','Publicly listed','Contact details verified','Vendor directly contacted','Active supplier','Quotation received']
const b64=b=>Buffer.from(b).toString('base64url'),sign=p=>crypto.createHmac('sha256',SECRET).update(p).digest('base64url')
const mkTok=u=>{const p=b64(JSON.stringify({id:u.id,exp:Date.now()+7*864e5}));return p+'.'+sign(p)}
function who(req){const t=(req.headers.authorization||'').replace(/^Bearer /,''),[p,s]=t.split('.');if(!p||!s)return null
  try{const a=Buffer.from(sign(p)),c=Buffer.from(s);if(a.length!==c.length||!crypto.timingSafeEqual(a,c))return null
    const j=JSON.parse(Buffer.from(p,'base64url'));if(j.exp<Date.now())return null;return db.prepare('SELECT id,email,name,company,role FROM users WHERE id=?').get(j.id)||null}catch{return null}}
const hash=(pw,salt=crypto.randomBytes(16).toString('hex'))=>salt+':'+crypto.scryptSync(pw,salt,64).toString('hex')
const okPw=(pw,h)=>{const[s,x]=h.split(':'),y=crypto.scryptSync(pw,s,64).toString('hex');return crypto.timingSafeEqual(Buffer.from(x),Buffer.from(y))}
const hits=new Map()
const limited=ip=>{const n=Date.now(),a=(hits.get(ip)||[]).filter(t=>n-t<60000);a.push(n);hits.set(ip,a);return a.length>10}
const C=(v,n=200)=>v==null?null:String(v).trim().slice(0,n)||null
const send=(res,c,o)=>{res.writeHead(c,{'content-type':'application/json'});res.end(JSON.stringify(o))}
async function body(req){let b='';for await(const c of req){b+=c;if(b.length>2e5)throw new Error('too large')}return b?JSON.parse(b):{}}
export async function handleApi(req,res){
  const u=new URL(req.url,'http://x'),p=u.pathname,m=req.method
  if(!/^\/api\/(auth|me|projects$|suppliers|enquiries|optout|audit)/.test(p))return false
  try{
    if(m==='POST'&&p==='/api/auth/register'||m==='POST'&&p==='/api/auth/login'){
      if(limited(req.socket.remoteAddress))return send(res,429,{error:'Too many attempts. Try again in a minute.'})
      const j=await body(req),email=C(j.email)?.toLowerCase(),pw=String(j.password||'')
      if(!email||!/^\S+@\S+\.\S+$/.test(email))return send(res,400,{error:'Valid email required'})
      if(p.endsWith('register')){
        if(pw.length<8)return send(res,400,{error:'Password must be at least 8 characters'})
        if(db.prepare('SELECT 1 FROM users WHERE email=?').get(email))return send(res,409,{error:'Email already registered'})
        const r=db.prepare('INSERT INTO users(email,name,company,pw) VALUES(?,?,?,?)').run(email,C(j.name,80),C(j.company,120),hash(pw))
        audit(r.lastInsertRowid,'register',email);const us={id:Number(r.lastInsertRowid),email,name:C(j.name,80),company:C(j.company,120),role:'member'}
        return send(res,201,{token:mkTok(us),user:us})}
      const row=db.prepare('SELECT * FROM users WHERE email=?').get(email)
      if(!row||!okPw(pw,row.pw)){audit(null,'login_failed',email);return send(res,401,{error:'Wrong email or password'})}
      audit(row.id,'login',email);return send(res,200,{token:mkTok(row),user:{id:row.id,email,name:row.name,company:row.company,role:row.role}})}
    const me=who(req);if(!me)return send(res,401,{error:'Sign in required'})
    if(p==='/api/me')return send(res,200,me)
    if(p==='/api/projects'){
      if(m==='GET')return send(res,200,db.prepare('SELECT * FROM projects WHERE user_id=? ORDER BY id DESC').all(me.id))
      if(m==='POST'){const j=await body(req),r=db.prepare('INSERT INTO projects(user_id,name,brief) VALUES(?,?,?)').run(me.id,C(j.name,120)||'Untitled',JSON.stringify(j.brief||{}).slice(0,4000));audit(me.id,'project_create',j.name);return send(res,201,{id:Number(r.lastInsertRowid)})}}
    if(p==='/api/suppliers'){
      if(m==='GET'){const q='%'+(u.searchParams.get('q')||'')+'%',s=u.searchParams.get('state')||'',st=u.searchParams.get('status')||''
        return send(res,200,db.prepare('SELECT * FROM suppliers WHERE user_id=? AND (name LIKE ? OR product LIKE ?) AND (?=\'\' OR state=?) AND (?=\'\' OR status=?) ORDER BY id DESC LIMIT 200').all(me.id,q,q,s,s,st,st))}
      if(m==='POST'){const j=await body(req);if(!C(j.name))return send(res,400,{error:'Company name required'})
        // New records never start as verified. Only the user's own entry (User-submitted) or an AI/public lead.
        const status=['AI-discovered','Publicly listed'].includes(j.status)?j.status:'User-submitted',src=C(j.source,200)||'Added by user'
        const r=db.prepare('INSERT INTO suppliers(user_id,project_id,name,category,product,city,state,website,phone,email,source,status) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)').run(me.id,j.projectId??null,C(j.name),C(j.category,60),C(j.product),C(j.city,60),C(j.state,60),C(j.website),C(j.phone,30),C(j.email)?.toLowerCase()||null,src,status)
        audit(me.id,'supplier_add',j.name);return send(res,201,{id:Number(r.lastInsertRowid),status})}}
    let mm=p.match(/^\/api\/suppliers\/(\d+)$/)
    if(mm&&m==='PATCH'){const j=await body(req),s=db.prepare('SELECT * FROM suppliers WHERE id=? AND user_id=?').get(+mm[1],me.id);if(!s)return send(res,404,{error:'Not found'})
      if(j.status){const i=LADDER.indexOf(j.status);if(i<0)return send(res,400,{error:'Unknown status'})
        if(i>=3&&!C(j.evidence,500))return send(res,400,{error:'Evidence (what you checked and where) is required for this status'})
        db.prepare('UPDATE suppliers SET status=?,evidence=?,verified_at=? WHERE id=?').run(j.status,C(j.evidence,500),i>=3?new Date().toISOString():s.verified_at,s.id);audit(me.id,'supplier_status',s.name+' -> '+j.status)}
      return send(res,200,{ok:true})}
    if(p==='/api/enquiries'){
      if(m==='GET')return send(res,200,db.prepare('SELECT e.*,s.name AS supplier FROM enquiries e JOIN suppliers s ON s.id=e.supplier_id WHERE e.user_id=? ORDER BY e.id DESC').all(me.id))
      if(m==='POST'){const j=await body(req),ids=(j.supplierIds||[]).slice(0,30),out=[],skipped=[]
        for(const id of ids){const s=db.prepare('SELECT * FROM suppliers WHERE id=? AND user_id=?').get(+id,me.id);if(!s)continue
          if(s.email&&db.prepare('SELECT 1 FROM optouts WHERE email=?').get(s.email)){skipped.push({id:s.id,reason:'opted out'});continue}
          const text='This message is from an AI assistant writing on behalf of a prospective buyer. '+String(j.body||'').slice(0,3000)+'\n\nReply STOP to opt out of further messages.'
          const r=db.prepare('INSERT INTO enquiries(user_id,supplier_id,body) VALUES(?,?,?)').run(me.id,s.id,text);out.push(Number(r.lastInsertRowid))}
        audit(me.id,'enquiry_draft',out.length+' drafts');return send(res,201,{drafts:out,skipped})}}
    mm=p.match(/^\/api\/enquiries\/(\d+)\/approve$/)
    if(mm&&m==='POST'){const j=await body(req);if(j.confirm!==true)return send(res,400,{error:'Explicit confirm:true required'})
      const e=db.prepare('SELECT * FROM enquiries WHERE id=? AND user_id=?').get(+mm[1],me.id);if(!e||e.status!=='draft')return send(res,404,{error:'No draft found'})
      // No email/WhatsApp provider is connected yet, so approval is recorded but nothing is sent.
      db.prepare("UPDATE enquiries SET status='approved',approved_at=?,delivery='Not sent: no email provider configured' WHERE id=?").run(new Date().toISOString(),e.id)
      audit(me.id,'enquiry_approved',e.id);return send(res,200,{status:'approved',delivery:'Not sent: no email provider configured'})}
    if(p==='/api/optout'&&m==='POST'){const j=await body(req),e=C(j.email)?.toLowerCase();if(!e)return send(res,400,{error:'email required'});db.prepare('INSERT OR IGNORE INTO optouts(email) VALUES(?)').run(e);audit(me.id,'optout',e);return send(res,200,{ok:true})}
    if(p==='/api/audit'&&m==='GET')return send(res,200,db.prepare('SELECT action,detail,at FROM audit WHERE user_id=? ORDER BY id DESC LIMIT 100').all(me.id))
    return send(res,404,{error:'Not found'})
  }catch(e){return send(res,400,{error:String(e.message)})}
}
