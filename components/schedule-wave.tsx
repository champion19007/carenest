/**
 * A week of open slots, drawn as the soft area wave the reference uses.
 *
 * The shape is real: each point is how many slots that clinician actually has
 * open on that weekday, bucketed in IST by the caller. A decorative wave would
 * have been less work and would have implied a busy practice that may not
 * exist, which on a booking page is a claim rather than a flourish.
 */
export function ScheduleWave({ counts, days }: { counts: number[]; days: string[] }) {
  const W = 290
  const H = 72
  const peak = Math.max(1, ...counts)
  const peakAt = counts.indexOf(peak)
  const pts = counts.map((c, i) => [
    (i / (counts.length - 1)) * W,
    H - 8 - (c / peak) * (H - 26),
  ] as const)

  /* Catmull-Rom through the points, converted to cubic beziers. A polyline
     reads as a chart to be measured; the reference's curve reads as a mood,
     which is the honest register for "roughly when this clinic is busy". */
  let d = `M ${pts[0][0]} ${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    d += ` C ${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6},` +
         ` ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6},` +
         ` ${p2[0]} ${p2[1]}`
  }

  return (
    <div className="relative">
      <div className="rp-wave-days">{days.map(day => <span key={day}>{day}</span>)}</div>
      <svg className="rp-wave" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img"
        aria-label={`Open slots by weekday: ${days.map((day, i) => `${day} ${counts[i]}`).join(', ')}`}>
        <defs>
          <linearGradient id="rp-wave-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity=".95" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity=".35" />
          </linearGradient>
          <pattern id="rp-wave-hatch" width="6" height="6" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="6" stroke="var(--accent)" strokeOpacity=".45" strokeWidth="2" />
          </pattern>
        </defs>
        {/* The hatched band under the curve is the reference's second layer; it
            gives the wave a floor without drawing an axis. */}
        <rect x="0" y={H - 16} width={W} height="16" fill="url(#rp-wave-hatch)" />
        <path d={`${d} L ${W} ${H} L 0 ${H} Z`} fill="url(#rp-wave-fill)" />
        <path d={d} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
      </svg>
      {peak > 0 && (
        <div
          className="pointer-events-none absolute -translate-x-1/2 rounded-xl bg-card px-2.5 py-1 text-center shadow-[var(--shadow-card)]"
          style={{ left: `${(peakAt / (counts.length - 1)) * 100}%`, top: '1.9rem' }}
        >
          <span className="block text-[.6rem] leading-tight text-muted-foreground">slots</span>
          <span className="block text-sm font-semibold leading-tight">{peak}</span>
        </div>
      )}
    </div>
  )
}
