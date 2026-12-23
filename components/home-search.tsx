'use client'
import { useRouter } from 'next/navigation'
import { useTransition, type FormEvent } from 'react'
import { MapPin, Search, Stethoscope } from 'lucide-react'

/** The one search on the home page. A plain GET form, so it works before the script loads. */
export function HomeSearch() {
  const router = useRouter()
  const [pending, start] = useTransition()
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const params = new URLSearchParams()
    for (const key of ['q', 'area']) {
      const value = String(form.get(key) ?? '').trim()
      if (value) params.set(key, value)
    }
    start(() => router.push(`/search${params.size ? `?${params}` : ''}`))
  }
  return <form action="/search" onSubmit={submit} role="search" className="home-search">
    <label><Stethoscope aria-hidden="true" /><span>Speciality, reason or doctor</span><input name="q" placeholder="Dentist, fever, Dr Mehta" autoComplete="off" /></label>
    <label><MapPin aria-hidden="true" /><span>Area or PIN code</span><input name="area" placeholder="Kharghar or 410210" autoComplete="postal-code" /></label>
    <button type="submit" aria-disabled={pending}><Search className="size-5" aria-hidden="true" />{pending ? 'Searching…' : 'Search'}</button>
  </form>
}
