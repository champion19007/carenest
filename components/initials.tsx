import { initialsOf } from '@/components/avatar'

/** No provider photographs are held, so a person is shown as plain initials. */
export function Initials({ name, className = 'size-14 text-lg' }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-xl bg-open font-semibold text-open-foreground ${className}`}
    >
      {initialsOf(name)}
    </span>
  )
}
