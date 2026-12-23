import Link from 'next/link'
import {notFound} from 'next/navigation'
import {HelpPageShell} from '@/components/help-chrome'
import {helpCollections} from '@/lib/data'

export function generateStaticParams(){return helpCollections.map(({slug})=>({collection:slug}))}

export default async function CollectionPage({params}:{params:Promise<{collection:string}>}){
 const {collection:slug}=await params,collection=helpCollections.find(item=>item.slug===slug)
 if(!collection)notFound()
 return <HelpPageShell title={collection.title} trail={[{label:'Help centre',href:'/help'}]}>
  <div className="rows max-w-4xl">{collection.articles.map(a=><Link key={a.slug} href={`/help/${collection.slug}/${a.slug}`} className="row-link"><span><span className="row-title block font-medium">{a.title}</span><span className="block text-sm text-muted-foreground">{a.blurb}</span></span></Link>)}</div>
 </HelpPageShell>
}
