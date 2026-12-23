import {SponsoredClinics} from '@/components/sponsored-clinics'
import {PET_SPECIES,isPetSpecies} from '@/lib/species'
import Link from 'next/link'
import {searchDoctors} from '@/lib/db/sql'
import {ProviderCard} from '@/components/provider-card'
import {SiteHeader} from '@/components/site-header'
import {SiteFooter} from '@/components/site-footer'
export const dynamic='force-dynamic'
export const metadata={title:'Veterinary care · Mend'}
export default async function PetsPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const p=await searchParams,species=typeof p.species==='string'&&isPetSpecies(p.species)?p.species:undefined
 const vets=await searchDoctors({kind:'vet',species,video:p.video==='1',homeVisit:p.home==='1',limit:30})
 return <main className="min-h-screen bg-background"><SiteHeader/>
  <header className="page-head"><div className="care-container">
   <h1>Find a vet for your pet</h1>
   <p>Choose a vet who treats your kind of animal, add your pet’s profile, and request a published time.</p>
   <form className="mt-6 flex flex-wrap items-end gap-x-5 gap-y-3">
    <label className="w-full text-sm font-semibold sm:w-56">Animal<select name="species" defaultValue={species??''} className="field mt-1.5 capitalize"><option value="">Any animal</option>{PET_SPECIES.map(s=><option key={s} value={s}>{s[0].toUpperCase()+s.slice(1)}</option>)}</select></label>
    <label className="flex min-h-12 items-center gap-2"><input type="checkbox" className="size-5" name="video" value="1" defaultChecked={p.video==='1'}/>Video consultation</label>
    <label className="flex min-h-12 items-center gap-2"><input type="checkbox" className="size-5" name="home" value="1" defaultChecked={p.home==='1'}/>Home visits</label>
    <button className="care-button w-full sm:w-auto">Find vets</button>
   </form>
  </div></header>
  <div className="care-container py-8"><SponsoredClinics kind="vet"/>
   <div className="band-head"><h2 className="text-2xl">{vets.length} {vets.length===1?'vet':'vets'}</h2><div className="flex flex-wrap gap-x-6"><Link href="/account/pets" className="care-text-link">Manage your pets</Link><Link href="/home-care?for=pet" className="care-text-link">Home care for pets</Link></div></div>
   <div className="grid gap-5 lg:grid-cols-2">{vets.map(vet=><ProviderCard key={vet.id} doctor={vet}/>)}</div>
   {!vets.length&&<div className="border-y border-border py-8"><p>No vet matching these filters is currently published. Change the filters or check again later.</p><Link href="/pets" className="care-text-link mt-2">Show all vets</Link></div>}
   <p className="mt-8 max-w-2xl text-sm text-muted-foreground">If an animal is in urgent distress, contact a local veterinary emergency service. Online appointments do not create emergency coverage.</p>
  </div><SiteFooter/></main>
}
