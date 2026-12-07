import {useEffect,useRef,useState} from 'react'
export const Card=({children,className='',...p})=><div className={'card '+className} {...p}>{children}</div>
export const Tag=({children,c=''})=><span className={'tag '+c}>{children}</span>
export const Note=({children})=><div className="note">{children}</div>
export const Table=({head,rows})=><div className="tw"><table><thead><tr>{head.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((c,j)=><td key={j}>{c}</td>)}</tr>)}</tbody></table></div>
export function Reveal({children,className='',delay=0}){
  const r=useRef();useEffect(()=>{const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){r.current.classList.add('in');io.disconnect()}},{threshold:.12});io.observe(r.current);return()=>io.disconnect()},[])
  return <div ref={r} className={'rv '+className} style={{transitionDelay:delay+'s'}}>{children}</div>
}
export function useRun(){
  const [st,setSt]=useState('')
  return [st,async fn=>{setSt('Working…');try{await fn();setSt('')}catch(e){setSt('AI request failed: '+(e.message||'error')+'. Is the AI server running with ANTHROPIC_API_KEY set?')}}]
}

export const PageHead=({eyebrow,title,sub,children})=><div className="pg"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{sub&&<p className="sub">{sub}</p>}{children}</div>
export const Faq=({items})=><Card>{items.map(f=><details key={f[0]}><summary>{f[0]}</summary><div className="mu">{f[1]}</div></details>)}</Card>

const inl=(t,k)=>t.split(/(\*\*[^*]+\*\*|(?<![\w])_[^_\n]+_(?![\w]))/).map((x,i)=>/^\*\*[^*]+\*\*$/.test(x)?<b key={k+i}>{x.slice(2,-2)}</b>:/^_[^_\n]+_$/.test(x)?<i key={k+i}>{x.slice(1,-1)}</i>:x)
export function Md({text}){
  const L=String(text||'').split('\n'),out=[];let i=0
  while(i<L.length){
    const l=L[i]
    if(/^\s*\|/.test(l)){const rows=[];while(i<L.length&&/^\s*\|/.test(L[i])){rows.push(L[i].trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim()));i++}
      const body=rows.filter(r=>!r.every(c=>/^:?-+:?$/.test(c)));out.push(<div className="tw" key={i}><table><thead><tr>{body[0].map((c,j)=><th key={j}>{inl(c,j)}</th>)}</tr></thead><tbody>{body.slice(1).map((r,a)=><tr key={a}>{r.map((c,j)=><td key={j}>{inl(c,j)}</td>)}</tr>)}</tbody></table></div>);continue}
    if(/^\s*[-*] /.test(l)){const it=[];while(i<L.length&&/^\s*[-*] /.test(L[i])){it.push(L[i].replace(/^\s*[-*] /,''));i++}out.push(<ul key={i}>{it.map((x,j)=><li key={j}>{inl(x,j)}</li>)}</ul>);continue}
    if(/^\s*\d+[.)] /.test(l)){const it=[];while(i<L.length&&/^\s*\d+[.)] /.test(L[i])){it.push(L[i].replace(/^\s*\d+[.)] /,''));i++}out.push(<ol key={i}>{it.map((x,j)=><li key={j}>{inl(x,j)}</li>)}</ol>);continue}
    if(/^#{1,4} /.test(l)){out.push(<h4 key={i}>{inl(l.replace(/^#+ /,''),i)}</h4>);i++;continue}
    if(/^\s*-{3,}\s*$/.test(l)){out.push(<hr key={i}/>);i++;continue}
    if(!l.trim()){i++;continue}
    out.push(<p key={i}>{inl(l,i)}</p>);i++}
  return <div className="md">{out}</div>
}
