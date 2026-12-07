import {useEffect,useState} from 'react'
const newId=()=>'p_'+Math.random().toString(36).slice(2,10)+Date.now().toString(36)
// pg: generated content per dashboard page · vendors: your vendor list · log: activity / communication log
const D={pid:'',idea:'',pending:'',msgs:[],sel:{},done:{},stage:0,qs:[],bomAI:[],macAI:[],oppAI:[],rep:'',
  pg:{},vendors:[],ideas:[],fin:null,log:[],read:{},tasks:[],notes:{},proc:{qty:'',unit:'kg',fu:'3 days',ch:'Email',text:''},prof:{name:'',email:'',company:'',lang:'English',consent:true},bomSel:{}}
export function useProject(){
  const [s,set]=useState(()=>{let o;try{o={...D,...JSON.parse(localStorage.getItem('iti')||'{}')}}catch{o={...D}};if(!o.pid)o.pid=newId();return o})
  useEffect(()=>{const t=setTimeout(()=>{try{localStorage.setItem('iti',JSON.stringify(s))}catch{}},250);return()=>clearTimeout(t)},[s])
  // patch accepts an object or a function (state)=>object
  return [s,p=>set(o=>{const x=typeof p==='function'?p(o):p;return {...o,...x,...(x.msgs&&!x.msgs.length&&x.idea===''?{pid:newId()}:{})}})]
}
