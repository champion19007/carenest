'use client'
import {useEffect,useId,useState} from 'react'
import {Monitor,Moon,Sun} from 'lucide-react'
type Theme='light'|'dark'|'system'
/* Radios rather than buttons: the three options are one exclusive choice, so
   the browser gives arrow-key navigation and group semantics for free, and a
   screen reader announces "2 of 3" without any ARIA of our own. */
const options=[
 {value:'system' as const,label:'System',Icon:Monitor},
 {value:'light' as const,label:'Light',Icon:Sun},
 {value:'dark' as const,label:'Dark',Icon:Moon},
]
export function ThemeToggle({labelled=false}:{labelled?:boolean}={}){
 const [theme,setTheme]=useState<Theme>('system')
 const [ready,setReady]=useState(false)
 /* Unique per instance: a page may render the toggle twice (topbar and mobile
    nav), and two radio groups sharing a name would fight over one selection. */
 const name=useId()
 useEffect(()=>{let saved:Theme='system';try{const value=localStorage.getItem('mend-theme');if(value==='light'||value==='dark')saved=value}catch{}setTheme(saved);setReady(true)},[])
 useEffect(()=>{
  if(!ready)return
  const media=window.matchMedia('(prefers-color-scheme: dark)')
  function sync(){document.documentElement.classList.toggle('dark',theme==='dark'||(theme==='system'&&media.matches))}
  sync();media.addEventListener('change',sync)
  return()=>media.removeEventListener('change',sync)
 },[theme,ready])
 function change(next:Theme){setTheme(next);try{localStorage.setItem('mend-theme',next)}catch{}}
 return <fieldset><legend className={labelled?'text-sm font-medium':'sr-only'}>Colour theme</legend><div className={`care-segments ${labelled?'mt-3':'theme-segments'}`}>{options.map(({value,label,Icon})=><label key={value} title={labelled?undefined:label} className={theme===value?'selected':''}><input type="radio" name={name} value={value} checked={theme===value} onChange={()=>change(value)}/><Icon className="size-4" aria-hidden="true"/>{labelled?<span>{label}</span>:<span className="sr-only">{label}</span>}</label>)}</div></fieldset>
}
