'use server'

import { revalidatePath } from 'next/cache'
import { requireRole } from '@/lib/auth'
import { ensureSlots } from '@/lib/db/slots'
import { DomainError } from '@/lib/domain/errors'
import { addExtraHours, closeClinicDate, removeExtraHours, setSchedule } from '@/lib/domain/practice'

export type ScheduleState = { error?: string; notice?: string }

/* "" and other junk become NaN, which setSchedule rejects. */
const minutes = (value: FormDataEntryValue | undefined) => {
  const [hour, minute] = String(value ?? '').split(':').map(Number)
  return hour * 60 + minute
}

/* Closing at 00:00 means the end of the day. */
const closing = (value: FormDataEntryValue | undefined) => (value === '00:00' ? 1440 : minutes(value))

export async function saveSchedule(_prev: ScheduleState, form: FormData): Promise<ScheduleState> {
  const user = await requireRole('doctor', '/practice/settings')
  const starts = form.getAll('start'), ends = form.getAll('end'), duration = Number(form.get('duration'))
  try {
    const doctorId = await setSchedule(user.id, form.getAll('weekday').map((day, i) => ({
      weekday: Number(day),
      start_minute: minutes(starts[i]),
      end_minute: closing(ends[i]),
      duration_minutes: duration,
    })))
    await ensureSlots(doctorId)
    revalidatePath('/practice/settings')
    return { notice: 'Hours saved. Patients can book them now.' }
  } catch (error) {
    if (error instanceof DomainError) return { error: error.message }
    throw error
  }
}

export async function saveExtraHours(_prev: ScheduleState, form: FormData): Promise<ScheduleState> {
  const user = await requireRole('doctor', '/practice/settings')
  try {
    const doctorId = await addExtraHours(user.id, {
      day: String(form.get('day') ?? ''),
      start: minutes(form.get('start') ?? undefined),
      end: closing(form.get('end') ?? undefined),
      duration: Number(form.get('duration')),
    })
    await ensureSlots(doctorId)
    revalidatePath('/practice/settings')
    return { notice: 'Extra hours added. Patients can book them from 14 days before.' }
  } catch (error) {
    if (error instanceof DomainError) return { error: error.message }
    throw error
  }
}

export async function deleteExtraHours(form: FormData): Promise<void> {
  const user = await requireRole('doctor', '/practice/settings')
  await removeExtraHours(user.id, String(form.get('id') ?? ''))
  revalidatePath('/practice/settings')
}

export async function saveClosure(_prev: ScheduleState, form: FormData): Promise<ScheduleState> {
  const user = await requireRole('doctor', '/practice/settings')
  try {
    await closeClinicDate(user.id, String(form.get('day') ?? ''), String(form.get('reason') ?? ''))
    revalidatePath('/practice/settings')
    return { notice: 'That date is closed. Contact any patients already booked on it.' }
  } catch (error) {
    if (error instanceof DomainError) return { error: error.message }
    throw error
  }
}
