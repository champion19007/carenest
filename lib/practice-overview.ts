import {dayOffset, istDate} from './practice-calendar'

/* The clinic overview's two decisions, kept free of React so they can be
   tested: what needs doing now, and how the next seven days are loaded. */

export type OverviewVisit = {
  id: string; name: string; kind: string; status: string
  startsAt: string | null; endsAt: string | null
  /** An online payment is still outstanding, so the clinic has nothing to decide. */
  unpaidHold: boolean
}

const MINUTE = 60_000
/* A video room opens 10 minutes early and closes 30 minutes late (see
   inWindow in lib/domain/livekit.ts), so the call stays reachable if it overruns. */
const closes = (v: OverviewVisit) =>
  Date.parse(v.endsAt ?? v.startsAt ?? '') + (v.kind === 'video' ? 30 * MINUTE : 0)

export const awaitingDecision = (v: OverviewVisit, now: number) =>
  v.status === 'requested' && !v.unpaidHold && (!v.startsAt || Date.parse(v.startsAt) > now)

export const confirmedAhead = (v: OverviewVisit, now: number) =>
  v.status === 'confirmed' && !!v.startsAt && closes(v) >= now

export type NextStep =
  | {kind: 'visit' | 'join'; visit: OverviewVisit; waiting: number}
  | {kind: 'requests'; waiting: number}
  | {kind: 'close'; open: number}
  | {kind: 'clear'}

/** A visit within the hour comes first, then people waiting for an answer. */
export function nextStep(visits: OverviewVisit[], now: number): NextStep {
  const waiting = visits.filter(v => awaitingDecision(v, now)).length
  const visit = visits.filter(v => confirmedAhead(v, now))
    .sort((a, b) => Date.parse(a.startsAt!) - Date.parse(b.startsAt!))[0]
  const until = visit ? Date.parse(visit.startsAt!) - now : Infinity
  if (visit?.kind === 'video' && until <= 10 * MINUTE) return {kind: 'join', visit, waiting}
  if (waiting && until > 60 * MINUTE) return {kind: 'requests', waiting}
  if (visit) return {kind: 'visit', visit, waiting}
  const open = visits.filter(v => v.status === 'confirmed' && v.startsAt).length
  return open ? {kind: 'close', open} : {kind: 'clear'}
}

/** Confirmed visits and requests to decide on each of the next seven IST days. */
export function weekLoad(visits: OverviewVisit[], now: number) {
  const today = istDate(new Date(now))
  return Array.from({length: 7}, (_, i) => {
    const day = dayOffset(today, i)
    const here = visits.filter(v => v.startsAt && istDate(v.startsAt) === day)
    return {
      day,
      confirmed: here.filter(v => v.status === 'confirmed').length,
      awaiting: here.filter(v => awaitingDecision(v, now)).length,
    }
  })
}
