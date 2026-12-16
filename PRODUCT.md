# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two primary audiences, weighted equally (confirmed).

**Patients and families in India** booking care for the people and animals they
are responsible for. One account covers family members and pets, so the same
person books a paediatric visit and a cattle vet. They arrive on a phone,
often deciding between clinics they have never used, and the deciding factor
is usually cost and availability rather than brand.

**Clinics, doctors and veterinarians** running a practice. They work inside the
practice tools daily — calendar, patients, requests, billing, inventory,
expenses, reports — and evaluate the product on whether it reduces front-desk
work, not on how it looks to patients.

## Product Purpose

Book healthcare and veterinary appointments in India with the consultation fee
visible before committing. The product covers the full path: find a provider,
see the fee, book a clinic visit, a video consultation or a home-care visit,
pay, attend, and keep the record.

Success means a patient completes a booking without phoning the clinic, and a
clinic runs its day from the practice tools instead of a paper register.

## Positioning

Two claims a neighbouring product could not truthfully copy:

1. **The fee is shown before the booking**, not revealed at checkout or left to
   a phone call.
2. **One search spans human and animal care.** The same search that finds a
   dentist finds a cattle vet. Human-health marketplaces and veterinary apps
   are separate products everywhere else.

## Operating Context

Mobile-first. Patients are on phones, frequently on uneven connections, and in
a hurry or worried. Four care modes exist side by side: clinic visit, video
consultation, home-care visit, and pet care. Supporting surfaces cover labs,
pharmacy, records, addresses, billing and notifications.

Clinic staff use the practice surfaces on a desktop at a front desk during
working hours, usually with interruptions, and need dense scannable tables more
than they need marketing polish. Admin surfaces cover governance, payouts,
reconciliation, refunds, providers and partners.

## Capabilities and Constraints

**Confirmed functionality:** patient and family accounts, pets, provider search
and profiles, clinician scheduling with slot holds, clinic visits, LiveKit
video consultations, home-care requests, clinical records, billing and
checkout, partner and payout workflows, help centre, policies.

**Technical:** Next.js 16 App Router on Node 24; PostgreSQL (Neon hosted,
PGlite locally); Cashfree for payments, currently sandbox only; Twilio Verify
and WhatsApp for OTP; transactional outbox for notification delivery.

**Deliberate constraints:**
- The near-term goal is a **zero-cost public demo**, not a commercial launch.
  Hosting, database and messaging must stay on free tiers.
- DLT registration for Indian SMS/WhatsApp sender IDs is **deferred** until the
  demo proves itself.
- Provider licensing, clinical policies, external service activation and
  release readiness **still require separate review**. The product must not
  present itself as cleared for real patient care.

**Open decisions:** none blocking; see Brand Commitments.

## Brand Commitments

- **The name is open.** "CareNest" is the incumbent name but the user has put
  renaming on the table (confirmed). Nothing about the name is binding.
- **The current logo is rejected.** The existing shield-and-heart icon is to be
  replaced outright, not refined (confirmed).
- No other binding identity, voice or asset commitments exist. There is no
  brand book, no agency guidelines, and no colour or type the product is
  contractually held to.
- **The visual direction is the category standard, chosen deliberately.** Offered
  three directions on 2026-12-16, the user took the canon card ("The usual")
  over two distinctive worlds. Convention is therefore the commitment: the
  familiar telehealth/booking pattern language is executed straight, at full
  fidelity, with no irony and no smuggled quirk. This is binding; it is not a
  fallback and must not be "improved" back toward distinctiveness.
- **The craft bar is Stripe, Linear and Vercel** (confirmed). CareNest is held
  to their level of spacing, typographic discipline, state coverage and empty
  states — not to the polish level of the Indian health incumbents. Convention
  in pattern, top-tier in execution.

## Evidence on Hand

**Real and usable:**
- A 20-second screen recording of the running application:
  `docs/media/carenest-demo.mp4`, poster at `docs/media/carenest-poster.jpg`.
  Every frame is the real product.
- Ten seeded sample provider profiles with real-shaped consultation fees
  (₹400–₹1,500), labelled in the UI as sample profiles.
- A working booking path end to end, including sandbox payment and demo video
  consultations.

**Explicitly absent — do not fabricate:**
- No real patients, no real bookings, no real clinics onboarded.
- No testimonials, case studies, press coverage, ratings or user counts.
- No funding, team, partner or certification claims.
- No regulatory clearance or clinical endorsement of any kind.

## Product Principles

1. **Price before commitment.** Cost is never a surprise. If a fee is known, it
   is shown at the point of choosing, not the point of paying.
2. **One household, every dependent.** People and animals are both cared for by
   the same person; the product never makes that feel like two products.
3. **Serve the front desk as seriously as the patient.** Clinic tools are a
   working surface used all day, judged on speed and density, not charm.
4. **Say only what is true.** With no real users yet, the product earns trust by
   showing the working thing and labelling samples as samples.
5. **Degrade honestly.** Unconfigured features hide themselves rather than
   failing at the moment of use.

## Accessibility & Inclusion

**Multi-language from the start (confirmed).** Several Indian languages are
planned, not merely possible. This is a binding constraint on typography and
layout: type must carry Devanagari and other Indic scripts at the same optical
weight as Latin, line-height and component sizing must absorb taller scripts
without breaking, and no layout may depend on English string lengths.

Health decisions under stress, on phones, on uneven connections: contrast,
target size and legibility carry more weight here than visual novelty.
