import Link from 'next/link'

/**
 * Single-colour interlock mark plus wordmark.
 *
 * The mark is deliberately non-literal. The craft bar for this product is
 * Stripe, Linear and Vercel; none of the three draws its subject, and a heart,
 * cross or stethoscope is the first thing every generated healthcare identity
 * reaches for.
 *
 * Two solid pieces are cut by a stepped seam and set back together with a gap
 * between them — a join, which is what "mend" means. The step is placed so the
 * halves are equal and the whole mark is symmetric under a 180° rotation:
 * whichever piece is wider at the top is the narrower one at the bottom. An
 * earlier version put the step further right, and the corner radius then ate
 * the lower piece down to a sliver.
 *
 * The silhouette stays a rounded square, so at 16px in a favicon it still
 * reads as one confident shape with a seam through it rather than as detail
 * that has fallen apart.
 *
 * Everything is `currentColor`, so the lockup inherits whatever colour its
 * context sets and needs no `onDark` variant, no filled chip and no two-tone
 * wordmark.
 */
export function Logo({ compact = false, onDark = false }: { compact?: boolean; onDark?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="Mend home"
      className={`flex shrink-0 items-center gap-2.5 ${onDark ? 'text-banner-foreground' : 'text-foreground'}`}
    >
      <svg viewBox="0 0 20 20" className="size-7 text-primary sm:size-8" fill="none" aria-hidden="true">
        <defs>
          <clipPath id="mend-mark">
            <rect x="1" y="1" width="18" height="18" rx="5.75" />
          </clipPath>
        </defs>
        <g clipPath="url(#mend-mark)" fill="currentColor">
          <path d="M0 0 H10.8 V9.3 H7.8 V20 H0 Z" />
          <path d="M12.2 0 H20 V20 H9.2 V10.7 H12.2 Z" />
        </g>
      </svg>
      {!compact && (
        <span className="font-display text-[1.3125rem] font-semibold tracking-[-0.03em]">Mend</span>
      )}
    </Link>
  )
}
