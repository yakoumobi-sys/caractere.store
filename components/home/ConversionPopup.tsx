'use client'
import { useEffect, useRef, useState } from 'react'
const options = [{id:'tshirt',label:'T-shirt'},{id:'polo',label:'Polo'},{id:'hoodie',label:'Hoodie'},{id:'gilet',label:'Gilet'}] as const
export default function ConversionPopup({ urls }: {urls:Record<string,string>}) {
 const ref=useRef<HTMLDialogElement>(null)
 const [choice,setChoice]=useState<string>('')
 useEffect(()=>{
  const key='caractere-conversion-v1'
  try {if(sessionStorage.getItem(key))return} catch {}
  const timer=window.setTimeout(()=>{
   if(document.visibilityState!=='visible'||document.querySelector('dialog[open]'))return
   const d=ref.current
   if(d&&!d.open){try{sessionStorage.setItem(key,'1')}catch{};d.showModal()}
  },15000)
  const cancel=(e:MouseEvent)=>{if(!ref.current?.open&&e.target instanceof Element&&e.target.closest('a,button'))clearTimeout(timer)}
  document.addEventListener('click',cancel)
  return ()=>{clearTimeout(timer);document.removeEventListener('click',cancel)}
 },[])
 const selected=options.find(o=>o.id===choice)
 const buttonStyle={display:'block',width:'100%',padding:'15px 18px',borderRadius:12,border:'1px solid #d9dedb',background:'#fff',color:'#151915',fontSize:16,fontWeight:650,textAlign:'left' as const,cursor:'pointer'}
 const quiet={...buttonStyle,background:'transparent',border:0,fontWeight:400,textAlign:'center' as const,color:'#555'}
 return <dialog ref={ref} aria-label="Simulation gratuite Caractère" style={{width:'100%',height:'100%',maxWidth:'none',maxHeight:'none',margin:0,padding:24,border:0,background:'#f7f8f5',color:'#151915',overflow:'auto'}}>
 <div style={{width:'100%',maxWidth:440,minHeight:'100%',margin:'auto',display:'flex',flexDirection:'column',justifyContent:'center',gap:12}}>
 <small style={{fontWeight:800,letterSpacing:2}}>CARACTÈRE</small>
 <h2 style={{fontSize:'clamp(32px,7vw,48px)',fontWeight:800,lineHeight:1.04,letterSpacing:'-.045em',margin:'10px 0'}}>{selected?'Visualise ton logo sur ton '+selected.label.toLowerCase():'Sur quel vêtement veux-tu voir ton logo ?'}</h2>
 <p style={{margin:'0 0 10px',color:'#555',lineHeight:1.5}}>{selected?'Choisis les détails et envoie ta demande à notre atelier. La simulation est gratuite, sans engagement.':'Un aperçu gratuit avant de passer commande.'}</p>
 {selected?<><a href={urls[selected.id]} onClick={()=>ref.current?.close()} style={{...buttonStyle,background:'#151915',color:'white',textAlign:'center',textDecoration:'none'}}>Créer ma simulation gratuite</a><button type="button" style={quiet} onClick={()=>setChoice('')}>Changer de vêtement</button></>:options.map(o=><button key={o.id} type="button" style={buttonStyle} onClick={()=>setChoice(o.id)}>{o.label}</button>)}
 <button type="button" style={quiet} onClick={()=>ref.current?.close()}>Non merci, continuer sur le site</button>
 </div></dialog>
}
