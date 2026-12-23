import Link from 'next/link'

/** A figure that opens the page it was counted from. */
export function Count({href, label, value, detail}: {
  href: string; label: string; value: string; detail?: string
}) {
  return <li><Link href={href}>
    <span>{label}{detail && <small>{detail}</small>}</span><strong>{value}</strong>
  </Link></li>
}
