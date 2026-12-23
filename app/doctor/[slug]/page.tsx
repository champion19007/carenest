import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { BadgeCheck, Star } from 'lucide-react'
import '@/app/search.css'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { ReviewList } from '@/components/review-list'
import { BookingPanel } from '@/components/booking-panel'
import { Initials } from '@/components/initials'
import { findDoctorBySlug, searchDoctors } from '@/lib/db/sql'
import { listReviews } from '@/lib/db/docs'
import { currentUser } from '@/lib/auth'
import { localMode } from '@/lib/secrets'
import { HORIZON_DAYS, validDay } from '@/lib/availability'
import { istDateKey } from '@/lib/slot-format'
import { openSlots, ensureSlots } from '@/lib/db/slots'

/** Public and indexable — this is how patients arrive from a search engine. */
export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const doctor = await findDoctorBySlug(slug)
  if (!doctor) return { title: 'Doctor not found · Mend' }

  const title = `${doctor.name}, ${doctor.speciality} in ${doctor.locality}, ${doctor.city}`
  return {
    ...(doctor.is_demo?{robots:{index:false,follow:false}}:{}),
    title: `${title} · Mend`,
    description: `Book an appointment with ${doctor.name}, ${doctor.qualification}. ${doctor.experience} years experience. Consultation fee ₹${doctor.fee}. ${doctor.about}`,
    alternates: { canonical: `/doctor/${doctor.slug}` },
    openGraph: { title, description: doctor.about, type: 'profile' },
  }
}

/** Serialises JSON-LD so it cannot terminate the surrounding script tag. */
function safeJsonLd(value: unknown) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
}

export default async function DoctorProfile({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ date?: string | string[] }> }) {
  const [{ slug }, { date }] = await Promise.all([params, searchParams])
  const today = istDateKey(new Date())
  const doctor = await findDoctorBySlug(slug)
  if (!doctor) notFound()
  if(!doctor.catalogue_only)await ensureSlots(doctor.id)

  const [reviews, user, slots] = await Promise.all([listReviews(doctor.slug), currentUser(), openSlots(doctor.id, HORIZON_DAYS)])
  const similarAll = await searchDoctors({
    kind: doctor.kind as 'human' | 'vet',
    specialities: [doctor.speciality],
  })
  const similar = similarAll.filter((item) => item.slug !== doctor.slug).slice(0, 3)

  /* Structured data so search engines can render a rich result. */
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': doctor.kind==='vet'?'VeterinaryCare':'Physician',
    name: doctor.name,
    medicalSpecialty: doctor.speciality,
    description: doctor.about,
    address: {
      '@type': 'PostalAddress',
      addressLocality: doctor.locality,
      addressRegion: doctor.city,
      addressCountry: 'IN',
    },
    ...(doctor.reviews_count > 0 && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: doctor.rating,
        reviewCount: doctor.reviews_count,
      },
    }),
  }

  return (
    <main className="min-h-screen bg-background">
      <SiteHeader />
      {!doctor.is_demo&&<script
        type="application/ld+json"
        // JSON.stringify does not escape "<", so a value containing
        // "</script>" would close this tag early. Doctors supply their own
        // names during onboarding, so escape before embedding.
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />}

      <div className="profile">
        <nav aria-label="Breadcrumb" className="profile-crumbs">
          <Link href="/search">Doctors</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/search?speciality=${encodeURIComponent(doctor.speciality)}`}>{doctor.speciality}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{doctor.name}</span>
        </nav>

        <header className="profile-who">
          <Initials name={doctor.name} className="profile-initials" />
          <div className="min-w-0">
            <h1>
              {doctor.name}
              {doctor.verified_at && !doctor.is_demo && <BadgeCheck className="ml-2 inline size-6 align-[-.15em]" role="img" aria-label="Professional registration reviewed" />}
            </h1>
            <p className="text-lg">{doctor.speciality}</p>
            <p className="text-muted-foreground">{[doctor.clinic, doctor.locality, doctor.city].filter(Boolean).join(', ')}</p>
            {doctor.reviews_count > 0 && (
              <p className="mt-1 flex items-center gap-1.5">
                <Star className="size-4 fill-[var(--rating)] text-[var(--rating)]" aria-hidden="true" />
                <a href="#reviews" className="underline">{doctor.rating.toFixed(1)} · {doctor.reviews_count} {doctor.reviews_count === 1 ? 'review' : 'reviews'}</a>
              </p>
            )}
            {doctor.is_demo && <p className="tag">Sample profile, for demonstration only</p>}
          </div>
        </header>

        <aside id="book" className="book-panel" aria-labelledby="book-title">
          <h2 id="book-title">Book an appointment</h2>
          <p className="book-fee">₹{doctor.fee.toLocaleString('en-IN')} <span>consultation fee</span></p>
          {doctor.catalogue_only ? (
            <p className="text-muted-foreground">This is a demonstration profile. It does not offer real appointments or medical care.</p>
          ) : (
            <>
              <BookingPanel
                slug={doctor.slug}
                slots={slots.map((slot) => ({ slotId: slot.slot_id, startsAt: slot.slot_start }))}
                today={today}
                now={Date.now()}
                startDay={validDay(date, today)}
                offersVideo={doctor.video}
                offersHomeVisit={doctor.home_visit && (!doctor.is_demo || localMode())}
              />
              <p className="book-note">
                {!user && 'You will be asked to log in before you confirm. '}The time is checked again when you book.
              </p>
            </>
          )}
        </aside>

        <div className="profile-body">
          <dl className="profile-facts">
            <div><dt>Clinic</dt><dd>{doctor.clinic || 'Not listed'}</dd></div>
            <div><dt>Fee</dt><dd>₹{doctor.fee.toLocaleString('en-IN')} per consultation. Tests, procedures and medicines are billed separately.</dd></div>
            <div><dt>Visits</dt><dd>{['Clinic visit', doctor.video && 'Video consultation', doctor.home_visit && 'Home visit'].filter(Boolean).join(', ')}</dd></div>
            <div><dt>Languages</dt><dd>{doctor.languages.split(',').map((item) => item.trim()).filter(Boolean).join(', ') || 'Not listed'}</dd></div>
            <div><dt>Experience</dt><dd>{doctor.experience} years</dd></div>
            {doctor.cashless && <div><dt>Insurance</dt><dd>Cashless insurance accepted</dd></div>}
          </dl>

          <section id="about">
            <h2>About {doctor.name}</h2>
            <p className="max-w-prose">{doctor.about || 'This doctor has not added a description yet.'}</p>
          </section>

          <section id="qualifications">
            <h2>Qualifications and registration</h2>
            <dl className="profile-facts">
              <div><dt>Qualifications</dt><dd>{doctor.qualification || 'Not listed'}</dd></div>
              <div><dt>Registration</dt><dd>{[doctor.registration_no, doctor.council].filter(Boolean).join(', ') || 'Not listed'}</dd></div>
            </dl>
          </section>

          <section id="location">
            <h2>Location</h2>
            <p>{[doctor.clinic, doctor.locality, doctor.city].filter(Boolean).join(', ')} {doctor.pin_code}</p>
            {doctor.pin_code && <Link className="care-text-link" href={`/search?area=${encodeURIComponent(doctor.pin_code)}`}>See all doctors in {doctor.locality || 'this area'}</Link>}
          </section>

          <div id="reviews">
            <ReviewList doctorSlug={doctor.slug} doctorName={doctor.name} reviews={reviews} canReview={Boolean(user)} />
          </div>

          {similar.length > 0 && (
            <section>
              <h2>Other doctors in {doctor.speciality}</h2>
              <ul className="profile-similar">
                {similar.map((item) => (
                  <li key={item.slug}>
                    <Initials name={item.name} className="size-12" />
                    <div className="min-w-0 flex-1">
                      <Link href={`/doctor/${item.slug}`}>{item.name}</Link>
                      <p>{item.locality} · {item.experience} years’ experience · ₹{item.fee.toLocaleString('en-IN')}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>

      <SiteFooter />
    </main>
  )
}
