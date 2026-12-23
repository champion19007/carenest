import Link from 'next/link'
import {notFound} from 'next/navigation'
import {HelpPageShell} from '@/components/help-chrome'
import {helpCollections} from '@/lib/data'

export function generateStaticParams(){return helpCollections.flatMap(c=>c.articles.map(a=>({collection:c.slug,article:a.slug})))}

export default async function ArticlePage({params}:{params:Promise<{collection:string;article:string}>}){
 const {collection:collectionSlug,article:articleSlug}=await params
 const collection=helpCollections.find(item=>item.slug===collectionSlug),article=collection?.articles.find(item=>item.slug===articleSlug)
 if(!collection||!article)notFound()
 const related=collection.articles.filter(item=>item.slug!==article.slug).slice(0,4)
 return <HelpPageShell title={article.title} intro={article.blurb} trail={[{label:'Help centre',href:'/help'},{label:collection.title,href:`/help/${collection.slug}`}]}>
  <div className="split split-aside">
   <article className="max-w-prose space-y-4 text-[1.0625rem] leading-relaxed">{article.body.map(paragraph=><p key={paragraph.slice(0,40)}>{paragraph}</p>)}<p className="text-sm text-muted-foreground">Updated {article.date}</p></article>
   <aside className="space-y-8">
    {related.length>0&&<section><h2 className="mb-3 text-xl">Related articles</h2><div className="rows">{related.map(item=><Link key={item.slug} href={`/help/${collection.slug}/${item.slug}`} className="row-link"><span className="row-title">{item.title}</span></Link>)}</div></section>}
    <section><h2 className="text-xl">Did this not answer it?</h2><Link href="/contact" className="care-text-link">Contact support</Link></section>
   </aside>
  </div>
 </HelpPageShell>
}
