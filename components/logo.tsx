import Link from 'next/link'

/**
 * Single-colour nested mark plus wordmark.
 *
 * The mark is deliberately non-literal. The craft bar for this product is
 * Stripe, Linear and Vercel; none of the three draws its subject, and a heart,
 * cross or stethoscope is the first thing every generated healthcare identity
 * reaches for. Two nested rounded squares, the inner one sitting low in the
 * outer, read as something held — a nest — without depicting one.
 *
 * Everything is `currentColor`, so the lockup inherits whatever colour its
 * context sets and needs no `onDark` variant, no filled chip and no two-tone
 * wordmark. That is also why it survives at 16px in a favicon.
 */
export function Logo({ compact = false, onDark = false }: { compact?: boolean; onDark?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="CareNest home"
      className={`flex shrink-0 items-center gap-2.5 ${onDark ? 'text-banner-foreground' : 'text-foreground'}`}
    >
      <svg viewBox="0 0 20 20" className="size-7 sm:size-8" fill="none" aria-hidden="true">
        <rect x="1.25" y="1.25" width="17.5" height="17.5" rx="5.75" stroke="currentColor" strokeWidth="2" />
        <rect x="6.5" y="7.75" width="7" height="7" rx="2.25" fill="currentColor" />
      </svg>
      {!compact && (
        <span className="font-display text-[1.3125rem] font-semibold tracking-[-0.021em]">CareNest</span>
      )}
    </Link>
  )
}
