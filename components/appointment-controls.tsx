'use client'

import { useActionState, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cancelBooking, rescheduleBooking, type BookingState } from '@/app/actions/care'
import { SlotPicker } from '@/components/slot-picker'
import { slotLabel, type SlotOption } from '@/lib/slot-format'

export function AppointmentControls({ id, revision, slots, today, now, allowReschedule = true, rescheduleHint }: {
  id: string
  revision: number
  slots: SlotOption[]
  today: string
  now: number
  allowReschedule?: boolean
  rescheduleHint?: string
}) {
  const [cancel, cancelAction, cancelPending] = useActionState(cancelBooking, {} as BookingState)
  const [move, moveAction, movePending] = useActionState(rescheduleBooking, {} as BookingState)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [slotId, setSlotId] = useState('')
  const chosen = slots.find(slot => slot.slotId === slotId)
  const busy = cancelPending || movePending

  return <details className="appointment-tools mt-4 border-t border-border pt-2">
    <summary className="flex min-h-11 w-fit items-center gap-2 rounded-md pr-2 text-sm font-semibold text-primary">
      Manage appointment <ChevronDown size={16} aria-hidden="true" />
    </summary>
    <div className="space-y-3 pb-2">
      {allowReschedule && slots.length > 0 ? <form action={moveAction} className="move-visit">
        <input type="hidden" name="bookingId" value={id} />
        <input type="hidden" name="revision" value={revision} />
        <input type="hidden" name="slotId" value={slotId} />
        <p className="mb-2 font-semibold">Choose another time</p>
        <SlotPicker slots={slots} today={today} now={now} slotId={slotId} onChange={setSlotId} />
        <button disabled={busy || !chosen} className="care-secondary mt-4">{movePending ? 'Saving…' : chosen ? `Move to ${slotLabel(chosen.startsAt)}` : 'Choose a time'}</button>
      </form> : <p className="text-sm text-muted-foreground">
        {allowReschedule ? 'There are no other times available to book in the next 14 days.' : rescheduleHint}
      </p>}
      {(move.error || move.notice) && <p role={move.error ? 'alert' : 'status'} className="text-sm">{move.error ?? move.notice}</p>}
      {confirmCancel ? <form action={cancelAction} className="space-y-2 rounded-lg border border-border p-3">
        <input type="hidden" name="bookingId" value={id} />
        <input type="hidden" name="revision" value={revision} />
        <p className="text-sm">Cancel this appointment? The time may become available to someone else.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setConfirmCancel(false)} disabled={busy} className="care-secondary">Keep appointment</button>
          <button disabled={busy} className="min-h-11 rounded-md px-3 text-sm font-semibold text-warning">{cancelPending ? 'Cancelling…' : 'Confirm cancellation'}</button>
        </div>
      </form> : <button type="button" onClick={() => setConfirmCancel(true)} disabled={busy} className="min-h-11 text-sm font-semibold text-warning">Cancel appointment</button>}
      {(cancel.error || cancel.notice) && <p role={cancel.error ? 'alert' : 'status'} className="text-sm">{cancel.error ?? cancel.notice}</p>}
    </div>
  </details>
}
