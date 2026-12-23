import Link from 'next/link'
import { IndianRupee, Languages, MapPin, Star } from 'lucide-react'
import { Initials } from '@/components/initials'
import type { DoctorRow } from '@/lib/db/sql'

/** One provider outside the search results, on the home page and in pet care. */
export function ProviderCard({ doctor, variant = 'list' }: { doctor: DoctorRow; variant?: 'list' | 'compact' }) {
  const profile = `/doctor/${doctor.slug}`
  const place = [doctor.clinic, doctor.locality, doctor.city].filter(Boolean).join(', ')
  const visits = ['Clinic visit', doctor.video && 'Video consultation', doctor.home_visit && 'Home visit'].filter(Boolean).join(' · ')
  return (
    <article className={variant === 'compact' ? 'provider-compact p-5' : 'provider-list'}>
      <div className="flex items-start gap-4">
        <Initials name={doctor.name} />
        <div className="min-w-0 flex-1">
          <h3 className="text-lg"><Link href={profile} className="hover:underline">{doctor.name}</Link></h3>
          <p>{doctor.speciality}</p>
          {doctor.is_demo && <p className="text-sm text-muted-foreground">Sample profile</p>}
        </div>
      </div>
      <ul className="mt-4 grid gap-2 text-sm">
        {doctor.reviews_count > 0 && <li className="flex items-start gap-2"><Star className="mt-0.5 size-4 shrink-0 fill-[var(--rating)] text-[var(--rating)]" aria-hidden="true" />{doctor.rating.toFixed(1)} · {doctor.reviews_count} {doctor.reviews_count === 1 ? 'review' : 'reviews'}</li>}
        {place && <li className="flex items-start gap-2"><MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{place}</li>}
        <li className="flex items-start gap-2"><IndianRupee className="mt-0.5 size-4 shrink-0" aria-hidden="true" />₹{doctor.fee.toLocaleString('en-IN')} consultation fee</li>
        {doctor.languages && <li className="flex items-start gap-2"><Languages className="mt-0.5 size-4 shrink-0" aria-hidden="true" />{doctor.languages.split(',').map((item) => item.trim()).join(', ')}</li>}
      </ul>
      <p className="mt-3 text-sm text-muted-foreground">{visits} · {doctor.experience} years’ experience</p>
      <div>
        {doctor.catalogue_only
          ? <Link className="care-secondary w-full" href={profile}>View profile</Link>
          : <Link className="care-button w-full" href={`${profile}#book`}>See times</Link>}
      </div>
    </article>
  )
}
