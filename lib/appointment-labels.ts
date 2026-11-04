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
