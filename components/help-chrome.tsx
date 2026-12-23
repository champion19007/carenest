import Link from 'next/link'
import {SiteHeader} from './site-header'
import {SiteFooter} from './site-footer'
import {helpCollections} from '@/lib/data'

/** Every help page: site header, a heading with the article search, then the page. */
export function HelpPageShell({title,intro,trail=[],query='',children}:{title:string;intro?:string;trail?:{label:string;href:string}[];query?:string;children:React.ReactNode}){
 return <main className="min-h-screen bg-background"><SiteHeader/>
  <header className="page-head"><div className="care-container">
   {trail.length>0&&<nav aria-label="Breadcrumb" className="crumbs">{trail.map((t,i)=><span key={t.href}>{i>0&&<span aria-hidden="true">/ </span>}<Link href={t.href}>{t.label}</Link></span>)}</nav>}
   <h1>{title}</h1>{intro&&<p>{intro}</p>}
   <form action="/help" role="search" className="help-search"><input name="q" type="search" defaultValue={query} aria-label="Search help articles" placeholder="Search help, for example refunds" className="field"/><button className="care-secondary">Search</button></form>
  </div></header>
  <div className="care-container py-8">{children}</div>
  <SiteFooter/></main>
}

/** Articles containing every word typed, in the title, summary or text. */
export function findArticles(query:string){
 const words=query.toLowerCase().split(/\s+/).filter(Boolean)
 if(!words.length)return []
 return helpCollections.flatMap(c=>c.articles.filter(a=>{const text=[c.title,a.title,a.blurb,...a.body].join(' ').toLowerCase();return words.every(w=>text.includes(w))}).map(a=>({...a,href:`/help/${c.slug}/${a.slug}`,collection:c.title})))
}
