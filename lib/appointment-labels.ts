const statusLabels: Record<string, string> = {
  confirmed: 'Confirmed',
  attended: 'Completed',
  cancelled: 'Cancelled',
  declined: 'Declined',
  rejected: 'Declined',
  no_show: 'Missed visit',
  expired: 'Expired',
}

export function appointmentStatusLabel(status: string, paymentRequired = false) {
  if (status === 'requested') return paymentRequired ? 'Awaiting payment' : 'Awaiting clinic confirmation'
  return statusLabels[status] ?? status.replaceAll('_', ' ')
}

const visitModes: Record<string, string> = {
  clinic: 'Clinic visit', video: 'Video consultation', home_visit: 'Home visit',
}

export function visitModeLabel(mode: string) {
  return visitModes[mode] ?? 'Appointment'
}

type Times = { starts_at: string | null; ends_at: string | null }
const within = (visit: Times, before: number, after: number, now: number) => Boolean(visit.starts_at && visit.ends_at)
  && now >= +new Date(visit.starts_at!) - before * 60_000 && now <= +new Date(visit.ends_at!) + after * 60_000

/* These two mirror what the server enforces (lib/domain/livekit.ts and
   checkInAppointment), so a button is shown only when it would work. */
export const callIsOpen = (visit: Times, now = Date.now()) => within(visit, 10, 30, now)
export const checkInIsOpen = (visit: Times, now = Date.now()) => within(visit, 60, 60, now)
