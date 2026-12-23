import Link from 'next/link'
import {HelpPageShell,findArticles} from '@/components/help-chrome'
import {helpCollections} from '@/lib/data'
import {faqs} from '@/lib/content'

export const metadata={title:'Help centre · Mend'}

export default async function HelpPage({searchParams}:{searchParams:Promise<{q?:string|string[]}>}){
 const raw=(await searchParams).q,query=typeof raw==='string'?raw.trim().slice(0,100):'',found=findArticles(query)
 return <HelpPageShell title="How can we help?" query={query}>
  {query?<section><div className="band-head"><h2 className="text-2xl">{found.length} {found.length===1?'article':'articles'} for “{query}”</h2><Link href="/help" className="care-text-link">All topics</Link></div>
   {found.length?<div className="rows">{found.map(a=><Link key={a.href} href={a.href} className="row-link"><span><span className="row-title block font-medium">{a.title}</span><span className="block text-sm text-muted-foreground">{a.collection}. {a.blurb}</span></span></Link>)}</div>:<p>Try a shorter word, or <Link href="/contact" className="underline">contact support</Link>.</p>}
  </section>:<>
   <div className="grid gap-x-14 gap-y-10 md:grid-cols-2">{helpCollections.map(({slug,title,articles})=><section key={slug}><h2 className="mb-3 text-xl"><Link href={`/help/${slug}`} className="hover:underline">{title}</Link></h2><div className="rows">{articles.map(a=><Link key={a.slug} href={`/help/${slug}/${a.slug}`} className="row-link"><span className="row-title">{a.title}</span></Link>)}</div></section>)}</div>
   <section className="mt-12 max-w-4xl"><h2 className="mb-4 text-2xl">Quick answers</h2><div className="rows faq">{faqs.map(f=><details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div></section>
  </>}
  <section className="mt-12"><h2 className="text-2xl">Still need help?</h2><p className="mt-2 max-w-xl text-muted-foreground">Send a support request and check its status from your account.</p><div className="mt-4 flex flex-wrap gap-3"><Link href="/contact" className="care-button">Contact support</Link><Link href="/policies/privacy" className="care-secondary">Privacy details</Link></div></section>
 </HelpPageShell>
}
