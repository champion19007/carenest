import type { Metadata } from 'next'
import Link from 'next/link'
import '@/app/search.css'
import { SponsoredClinics } from '@/components/sponsored-clinics'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { SymptomRouting } from '@/components/symptom-routing'
import { routeSymptoms } from '@/lib/taxonomy'
import { DoctorResults } from '@/components/doctor-results'
import type { ResultDoctor } from '@/components/doctor-row'
import { NearbySuggestions } from '@/components/nearby-suggestions'
import { publicCampaigns } from '@/lib/domain/workspace-marketing'
import { validDay } from '@/lib/availability'
import { istDateKey } from '@/lib/slot-format'
import { openDays } from '@/lib/db/slots'
import {
  countMatchingDoctors,
  distinctSpecialities,
  doctorAreas,
  neighbouringAreas,
  resolveArea,
  searchDoctors,
  type DoctorQuery,
} from '@/lib/db/sql'
import { languages } from '@/lib/data'

const PER_PAGE = 30

export const dynamic = 'force-dynamic'

type SearchParams = Record<string, string | string[] | undefined>

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}): Promise<Metadata> {
  const params = await searchParams
  const raw = typeof params.area === 'string' ? params.area : ''
  const area = raw ? await resolveArea(raw) : undefined

  const title = area
    ? `Doctors in ${area.name}, ${area.city} (${area.pin_code})`
    : 'Find doctors near you'

  return {
    title: `${title} · Mend`,
    description: area
      ? `Doctors practising in ${area.name} (${area.pin_code}). Compare fees, experience and languages before you book.`
      : 'Browse doctors by area, speciality, fee and language. Consultation fees shown before you book. You can look without an account.',
    alternates: { canonical: area ? `/search?area=${area.pin_code}` : '/search' },
  }
}

function toArray(value: string | string[] | undefined): string[] {
  if (!value) return []
  return Array.isArray(value) ? value : value.split(',').filter(Boolean)
}

const FEE_BANDS: Record<string, [number | undefined, number | undefined]> = {
  'Under ₹500': [undefined, 499],
  '₹500 - ₹800': [500, 800],
  '₹800 - ₹1200': [800, 1200],
  '₹1200+': [1200, undefined],
}

const EXPERIENCE_BANDS: Record<string, [number | undefined, number | undefined]> = {
  '0-5 years': [0, 5],
  '5-10 years': [5, 10],
  '10+ years': [10, undefined],
  '15+ years': [15, undefined],
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const today = istDateKey(new Date())
  const page = Math.min(333, Math.max(1, Math.trunc(Number(params.page)) || 1))

  const rawArea = typeof params.area === 'string' ? params.area.trim() : ''
  /* Step 1: resolve whatever was typed to a known area, by indexed lookup. */
  const area = rawArea ? await resolveArea(rawArea) : undefined

  /* What was typed, if it reads like a complaint rather than a place. Pure
     table lookup — no model, no network, no key. */
  const symptomText = typeof params.q === 'string' ? params.q.trim() : ''
  const routing = process.env.ENABLE_SYMPTOM_ROUTING==='1' && symptomText ? routeSymptoms(symptomText) : null

  const fees = typeof params.fees === 'string' ? params.fees : ''
  const experience = typeof params.experience === 'string' ? params.experience : ''
  const [minFee, maxFee] = FEE_BANDS[fees] ?? []
  const [minExperience, maxExperience] = EXPERIENCE_BANDS[experience] ?? []

  const query: DoctorQuery = {
    kind: 'human',
    pinCode: area?.pin_code,
    text: routing?.specialities.length ? undefined : symptomText || undefined,
    /* An explicit filter always wins — the suggestion only fills the gap when
       the patient has not said who they want to see. */
    specialities: toArray(params.speciality).length
      ? toArray(params.speciality)
      : (routing?.specialities ?? []),
    languages: toArray(params.language),
    minFee,
    maxFee,
    minExperience,
    maxExperience,
    video: params.video === '1',
    homeVisit: params.home === '1',
    cashless: params.cashless === '1',
    femaleOnly: params.female === '1',
    sort: (params.sort as DoctorQuery['sort']) ?? 'relevance',
    openOn: validDay(params.date, today),
    limit: PER_PAGE,
    offset: (page - 1) * PER_PAGE,
  }

  /* Step 2: the rows, the total and the map, all from the same filter. */
  const unknownArea = Boolean(rawArea) && !area
  const [rows, total, areas, specialities, campaigns] = await Promise.all([
    unknownArea ? [] : searchDoctors(query),
    unknownArea ? 0 : countMatchingDoctors(query),
    doctorAreas(query),
    distinctSpecialities('human'),
    publicCampaigns('human'),
  ])
  const days = await openDays(rows.map((doctor) => doctor.id))
  const doctors: ResultDoctor[] = rows.map((doctor) => ({
    id: doctor.id, slug: doctor.slug, name: doctor.name, speciality: doctor.speciality, experience: doctor.experience,
    clinic: doctor.clinic, pin_code: doctor.pin_code, locality: doctor.locality, city: doctor.city, fee: doctor.fee,
    rating: doctor.rating, reviews_count: doctor.reviews_count, video: doctor.video, cashless: doctor.cashless,
    home_visit: doctor.home_visit, languages: doctor.languages, is_demo: doctor.is_demo, catalogue_only: doctor.catalogue_only,
    days: days[doctor.id] ?? {},
  }))

  /* Step 3: only fall back when an area was asked for and nobody matches there. */
  const showFallback = Boolean(rawArea) && total === 0
  const suggestions = !showFallback ? [] : area ? await neighbouringAreas(area.locality_id, 'human', 2, query) : areas.slice(0, 6)

  /* Carry the other filters across so choosing a nearby area doesn't reset them. */
  const preserved = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (key === 'area' || key === 'page' || typeof value !== 'string') continue
    preserved.set(key, value)
  }

  return (
    <main className="min-h-screen bg-background">
      <SiteHeader />
      <DoctorResults
        doctors={doctors}
        total={total}
        heading={[query.homeVisit && 'for home visits', area && `in ${area.name}`].filter(Boolean).join(' ')}
        pages={Math.ceil(total / PER_PAGE)}
        areas={areas}
        selectedArea={area?.pin_code}
        specialities={specialities}
        languages={languages}
        today={today}
        sponsored={campaigns.length > 0 && <SponsoredClinics kind="human" />}
        notice={routing && <SymptomRouting routing={routing} query={symptomText} />}
        empty={
          showFallback
            ? <NearbySuggestions area={area} rawInput={rawArea} suggestions={suggestions} preservedQuery={preserved.size ? `&${preserved}` : ''} />
            : <NoMatches beyondLast={total > 0} homeVisit={Boolean(query.homeVisit)} />
        }
      />
      <SiteFooter />
    </main>
  )
}

function NoMatches({ beyondLast, homeVisit }: { beyondLast: boolean; homeVisit: boolean }) {
  return (
    <section className="results-empty">
      <h2>{beyondLast ? 'There are no more doctors in this list' : homeVisit ? 'No home-visit doctors match this search' : 'No doctors match these filters'}</h2>
      <p>
        {beyondLast ? 'Go back to the first page to see everyone who matches.'
          : homeVisit ? 'You can send a care request for review, or change your search. Availability still needs confirmation.'
            : 'Try another day, a wider fee range or fewer specialities.'}
      </p>
      <div className="flex flex-wrap gap-3">
        {homeVisit && !beyondLast && <Link className="care-button" href="/home-care/request?service=doctor_visit">Request a home visit</Link>}
        <Link className="care-secondary" href="/search">See all doctors</Link>
      </div>
    </section>
  )
}
