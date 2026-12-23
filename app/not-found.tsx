import Link from 'next/link'
import {SiteHeader} from '@/components/site-header'
import {SiteFooter} from '@/components/site-footer'
export const metadata={title:'Page not found · Mend'}
export default function NotFound(){return <main className="min-h-screen bg-background"><SiteHeader/>
 <div className="care-container py-16"><h1 className="text-3xl">We couldn’t find that page</h1><p className="mt-3 max-w-xl text-muted-foreground">The address may be wrong, or the page may have been removed.</p><div className="mt-6 flex flex-wrap gap-3"><Link href="/search" className="care-button">Find a doctor</Link><Link href="/" className="care-secondary">Home</Link><Link href="/help" className="care-secondary">Help centre</Link></div></div>
 <SiteFooter/></main>}
