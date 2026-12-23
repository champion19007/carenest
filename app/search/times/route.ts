import { findDoctorBySlug } from '@/lib/db/sql'
import { openSlots } from '@/lib/db/slots'
import { HORIZON_DAYS, validDay } from '@/lib/availability'
import { istDateKey, type SlotOption } from '@/lib/slot-format'

/** The bookable times on one day for one listed doctor. Public, read-only. */
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams
  const slug = query.get('doctor') ?? ''
  const day = validDay(query.get('day'), istDateKey(new Date()))
  if (!day || !slug || slug.length > 200) return Response.json({ error: 'Choose a listed day.' }, { status: 400 })
  const doctor = await findDoctorBySlug(slug)
  if (!doctor) return Response.json({ error: 'That doctor is not listed.' }, { status: 404 })
  const open = doctor.catalogue_only ? [] : await openSlots(doctor.id, HORIZON_DAYS)
  const slots: SlotOption[] = open
    .filter((slot) => istDateKey(new Date(slot.slot_start)) === day)
    .map((slot) => ({ slotId: slot.slot_id, startsAt: slot.slot_start }))
  return Response.json({ slots }, { headers: { 'Cache-Control': 'no-store' } })
}
