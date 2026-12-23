'use client'
import Link from 'next/link'
import {Logo} from '@/components/logo'
import {useEffect} from 'react'
import {reportClientError} from '@/lib/client-reporting'
export default function ErrorPage({error,reset}:{error:Error&{digest?:string};reset:()=>void}){
 useEffect(()=>reportClientError(error),[error])
 return <main className="min-h-screen bg-background"><div className="site-header"><div className="care-container site-header-bar"><Logo/></div></div><div className="care-container"><section className="max-w-xl py-16"><h1 className="text-3xl">Mend is temporarily unavailable</h1><p role="alert" className="mt-4 text-muted-foreground">We couldn’t load this page. Please try again in a moment. If you were paying for an appointment, check its payment status before starting another payment.</p><div className="mt-6 flex flex-wrap gap-3"><button onClick={reset} className="care-button">Try again</button><Link href="/help" className="care-secondary">Help centre</Link></div></section></div></main>
}
