import {Building2, Home, Maximize2, MonitorPlay, Stethoscope} from 'lucide-react'

/* Presentation for the clinic overview. Every figure is passed in from
   practiceData(); nothing here invents a number, because a dashboard that
   shows a plausible-looking figure nobody measured is worse than a blank. */

export type ChipTone = 'good' | 'bad' | 'flat'

/** Two letters from a name, for the avatar circle. */
export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '??'
  return (parts[0][0] + (parts[1]?.[0] ?? '')).toUpperCase()
}

export function StatCard({label, value, caption, chip, tone = 'flat'}: {
  label: string; value: string; caption: string; chip?: string; tone?: ChipTone
}) {
  return <article className="dash-stat">
    <div className="dash-stat-head">
      <span>{label}</span>
      {/* Decorative affordance from the reference. It is not a control here,
          so it is hidden from assistive tech rather than announced as one. */}
      <Maximize2 size={15} aria-hidden="true" className="text-[var(--muted-foreground)]" />
    </div>
    <div className="dash-stat-foot">
      <strong className="dash-stat-value">{value}</strong>
      <span className="dash-stat-caption">{caption}</span>
      {chip && <span className={`dash-chip dash-chip-${tone}`}>{chip}</span>}
    </div>
  </article>
}

const modeIcons: Record<string, typeof Building2> = {
  clinic: Building2, video: MonitorPlay, home_visit: Home,
}

export function VisitType({kind, label}: {kind: string; label: string}) {
  const Icon = modeIcons[kind] ?? Stethoscope
  return <span className="dash-type"><Icon size={15} aria-hidden="true" />{label}</span>
}

/** A ring split by share. Segments arrive pre-counted and already non-zero. */
export function Donut({segments}: {segments: {label: string; value: number; colour: string}[]}) {
  const total = segments.reduce((sum, s) => sum + s.value, 0)
  /* r chosen so the circumference is a round 100: each segment's dash length
     is then literally its percentage, which keeps the rounding visible. */
  const r = 100 / (2 * Math.PI)
  let offset = 0
  return <div>
    <svg viewBox="0 0 40 40" className="mx-auto block h-40 w-40" role="img"
      aria-label={segments.map(s => `${s.label}: ${s.value}`).join(', ')}>
      {total === 0
        ? <circle cx="20" cy="20" r={r} fill="none" stroke="var(--muted)" strokeWidth="5" />
        : segments.map(s => {
          const share = (s.value / total) * 100
          const dash = `${share} ${100 - share}`
          /* 25 rotates the start to twelve o'clock; the running offset is
             negative because SVG dash offsets advance anticlockwise. */
          const el = <circle key={s.label} cx="20" cy="20" r={r} fill="none" stroke={s.colour}
            strokeWidth="5" strokeDasharray={dash} strokeDashoffset={25 - offset}
            transform="rotate(-90 20 20)" strokeLinecap="butt" />
          offset += share
          return el
        })}
    </svg>
    <div className="dash-legend">
      {segments.map(s => <span key={s.label}>
        <i style={{background: s.colour}} aria-hidden="true" />{s.label} · {s.value}
      </span>)}
    </div>
  </div>
}

/** Weekday columns. The tallest is tinted so the busiest day reads at a glance. */
export function Bars({bars}: {bars: {label: string; value: number}[]}) {
  const peak = Math.max(1, ...bars.map(b => b.value))
  return <div className="dash-bars" role="img"
    aria-label={bars.map(b => `${b.label}: ${b.value}`).join(', ')}>
    {bars.map(b => <div className="dash-bar" key={b.label}>
      {/* A floor of 3% keeps an empty day visible as an empty day rather than
          as nothing at all, which would read as missing data. */}
      <i style={{height: `${Math.max(3, (b.value / peak) * 100)}%`}}
        data-peak={b.value === peak && b.value > 0} />
      <span>{b.label}</span>
    </div>)}
  </div>
}
