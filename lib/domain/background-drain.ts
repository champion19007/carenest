import 'server-only'
import {deploymentIssue} from '@/lib/runtime-config'
import {reportError} from '@/lib/observability'

/* Vercel's Hobby plan allowed one cron per day, so hosted deployments never drained
   the outbox. A long-lived host runs the same work in process, with no scheduler,
   no shared secret and no HTTP hop. Concurrent instances are safe: claimBatch uses
   FOR UPDATE SKIP LOCKED, so two drains never claim the same event. */
const INTERVAL_MS = 15000
const BATCH = 20

let timer: ReturnType<typeof setInterval> | undefined
let running = false
let failures = 0

export function startBackgroundDrain() {
  if (timer) return
  // Edge bundles, build-time route collection, and local runs each exclude themselves:
  // scripts/worker.ts already drives the drain for `npm run dev` and `npm start`.
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  if (process.env.CARENEST_BUILD_PHASE === '1') return
  if (process.env.CARENEST_LOCAL_MODE === '1') return
  if (deploymentIssue()) return
  timer = setInterval(() => void tick(), INTERVAL_MS)
  timer.unref?.()
}

async function tick() {
  if (running) return
  running = true
  try {
    const {runLocalWork} = await import('./maintenance')
    await runLocalWork(BATCH)
    failures = 0
  } catch (cause) {
    failures++
    /* Never stop the timer. A stopped drain is silent, and silence here means
       booking notifications sit PENDING forever with nothing to say so — the
       exact defect this module exists to fix. Keep retrying and get loud
       instead, at the first failure and then on a widening interval so a
       persistent outage cannot flood the log. */
    if (failures === 1 || failures % 20 === 0) {
      reportError(cause, 'background_drain_failed', {attempts: failures})
    }
  } finally {
    running = false
  }
}
