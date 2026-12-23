'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Fragment, useEffect, useOptimistic, useState, useTransition, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, List, Map as MapIcon } from 'lucide-react'
import AreaList from '@/components/area-list'
import { WindowArrows } from '@/components/day-tiles'
import { DiscoverySearch } from '@/components/discovery-search'
import { DoctorResultRow, type ResultDoctor } from '@/components/doctor-row'
import { FilterMenu, FilterOption } from '@/components/filter-menu'
import { dayLabel, dayTiles, WINDOW_DAYS, windowCount } from '@/lib/availability'
import { addDays } from '@/lib/visit-calendar'
import type { AreaPin } from '@/lib/db/sql'

const AreaMap = dynamic(() => import('@/components/area-map').catch(() => ({ default: AreaList })), { ssr: false })

const feeBands = ['Under ₹500', '₹500 - ₹800', '₹800 - ₹1200', '₹1200+']
const experienceBands = ['0-5 years', '5-10 years', '10+ years', '15+ years']
const sorts = [
  { id: 'relevance', label: 'Best match' },
  { id: 'rating', label: 'Highest rated' },
  { id: 'fee-low', label: 'Lowest fee' },
  { id: 'experience', label: 'Most experienced' },
]
const filterKeys = ['date', 'speciality', 'video', 'home', 'fees', 'language', 'experience', 'female', 'cashless']

/**
 * The results page body. Filters live in the URL, so a result set can be
 * linked and shared; each change navigates and the server runs the query. The
 * controls answer at once and the old rows stay, dimmed, until the new ones
 * arrive.
 */
export function DoctorResults({
  doctors,
  total,
  heading,
  pages,
  areas,
  selectedArea,
  specialities,
  languages,
  today,
  sponsored,
  notice,
  empty,
}: {
  doctors: ResultDoctor[]
  total: number
  /** Follows the count: "in Kharghar". */
  heading: string
  pages: number
  areas: AreaPin[]
  selectedArea?: string
  specialities: string[]
  languages: string[]
  today: string
  sponsored?: ReactNode
  /** Shown above the rows, such as urgent-care advice. */
  notice?: ReactNode
  /** Shown in place of the rows when there are none. */
  empty?: ReactNode
}) {
  const router = useRouter()
  const url = useSearchParams().toString()
  const [pending, startTransition] = useTransition()
  const [query, setQuery] = useOptimistic(url)
  const params = new URLSearchParams(query)
  const [week, setWeek] = useState(0)
  const [view, setView] = useState<'both' | 'map' | 'list'>('both')
  const [pointed, setPointed] = useState<string>()
  const wide = useWide()

  function go(next: URLSearchParams) {
    next.delete('page')
    const value = next.toString()
    startTransition(() => {
      setQuery(value)
      router.push(value ? `/search?${value}` : '/search', { scroll: false })
    })
  }
  function set(key: string, value?: string) {
    const next = new URLSearchParams(query)
    if (value) next.set(key, value)
    else next.delete(key)
    go(next)
  }
  function clear(...keys: string[]) {
    const next = new URLSearchParams(query)
    for (const key of keys) next.delete(key)
    go(next)
  }
  const many = (key: string) => params.get(key)?.split(',').filter(Boolean) ?? []
  const toggle = (key: string, value: string) => {
    const now = many(key)
    set(key, (now.includes(value) ? now.filter((item) => item !== value) : [...now, value]).join(','))
  }
  const summary = (items: string[], noun: string) => (items.length > 1 ? `${items.length} ${noun}` : items[0])

  const weeks = windowCount(doctors.map((doctor) => doctor.days), today)
  const shownWeek = Math.min(week, weeks - 1)
  const range = dayTiles({}, today, shownWeek)
  const days = Array.from({ length: WINDOW_DAYS * weeks }, (_, i) => addDays(today, i))

  const date = params.get('date') ?? ''
  const speciality = many('speciality')
  const language = many('language')
  const video = params.get('video') === '1'
  const home = params.get('home') === '1'
  const fees = params.get('fees') ?? ''
  const experience = params.get('experience') ?? ''
  const female = params.get('female') === '1'
  const cashless = params.get('cashless') === '1'
  const sort = params.get('sort') ?? 'relevance'
  const more = [experience && `${experience} experience`, female && 'Female doctors', cashless && 'Cashless'].filter(Boolean) as string[]
  const filtered = filterKeys.some((key) => params.has(key))
  const page = Math.max(1, Number(params.get('page')) || 1)
  const pageHref = (number: number) => {
    const next = new URLSearchParams(url)
    if (number > 1) next.set('page', String(number))
    else next.delete('page')
    return `/search${next.size ? `?${next}` : ''}`
  }
  const showMap = wide ? view !== 'list' : view === 'map'

  return (
    <div className="results" data-view={view}>
      <div className="results-top">
        <DiscoverySearch
          key={`${params.get('q') ?? ''}|${params.get('area') ?? ''}`}
          defaultQuery={params.get('q') ?? ''}
          defaultArea={params.get('area') ?? ''}
          preserved={query}
          onSearch={go}
        />
      </div>

      <div className="results-filters" role="group" aria-label="Filters">
        <FilterMenu label="Date" value={date && days.includes(date) ? dayLabel(date, today) : ''} onClear={() => clear('date')}>
          <FilterOption type="radio" name="date" label="Any day" checked={!date} onChange={() => clear('date')} />
          {days.map((day) => (
            <FilterOption key={day} type="radio" name="date" label={dayLabel(day, today)} checked={date === day} onChange={() => set('date', day)} />
          ))}
        </FilterMenu>
        <FilterMenu label="Speciality" value={summary(speciality, 'specialities')} onClear={() => clear('speciality')}>
          {specialities.map((item) => (
            <FilterOption key={item} type="checkbox" label={item} checked={speciality.includes(item)} onChange={() => toggle('speciality', item)} />
          ))}
        </FilterMenu>
        <FilterMenu label="Clinic, video or home" value={[video && 'Video', home && 'Home visit'].filter(Boolean).join(' and ')} onClear={() => clear('video', 'home')}>
          <p>Every doctor here sees patients at a clinic. Narrow to those who also offer:</p>
          <FilterOption type="checkbox" label="Video consultation" checked={video} onChange={() => set('video', video ? '' : '1')} />
          <FilterOption type="checkbox" label="Home visit" checked={home} onChange={() => set('home', home ? '' : '1')} />
        </FilterMenu>
        <FilterMenu label="Fee" value={fees} onClear={() => clear('fees')}>
          <p>What the doctor charges to see you. Tests cost extra.</p>
          <FilterOption type="radio" name="fees" label="Any fee" checked={!fees} onChange={() => clear('fees')} />
          {feeBands.map((item) => (
            <FilterOption key={item} type="radio" name="fees" label={item} checked={fees === item} onChange={() => set('fees', item)} />
          ))}
        </FilterMenu>
        <FilterMenu label="Language" value={summary(language, 'languages')} onClear={() => clear('language')}>
          {languages.map((item) => (
            <FilterOption key={item} type="checkbox" label={item} checked={language.includes(item)} onChange={() => toggle('language', item)} />
          ))}
        </FilterMenu>
        <FilterMenu label="More filters" value={summary(more, 'more filters')} onClear={() => clear('experience', 'female', 'cashless')}>
          <h3>Doctor</h3>
          <FilterOption type="checkbox" label="Female doctors only" checked={female} onChange={() => set('female', female ? '' : '1')} />
          <FilterOption type="checkbox" label="Cashless insurance accepted" checked={cashless} onChange={() => set('cashless', cashless ? '' : '1')} />
          <h3>Experience</h3>
          <FilterOption type="radio" name="experience" label="Any experience" checked={!experience} onChange={() => clear('experience')} />
          {experienceBands.map((item) => (
            <FilterOption key={item} type="radio" name="experience" label={item} checked={experience === item} onChange={() => set('experience', item)} />
          ))}
        </FilterMenu>
        <FilterMenu label="Sort" value={sort === 'relevance' ? '' : sorts.find(({ id }) => id === sort)?.label} onClear={() => clear('sort')}>
          {sorts.map(({ id, label }) => (
            <FilterOption key={id} type="radio" name="sort" label={label} checked={sort === id} onChange={() => set('sort', id === 'relevance' ? '' : id)} />
          ))}
        </FilterMenu>
        {filtered && <button type="button" className="clear-all" onClick={() => clear(...filterKeys)}>Clear all</button>}
      </div>

      <div className="results-body">
        <div className="results-head">
          <h1>{total.toLocaleString('en-IN')} {total === 1 ? 'doctor' : 'doctors'} {heading}</h1>
          {doctors.length > 0 && (
            <div className="results-window">
              <p>{dayLabel(range[0].day, today)} – {dayLabel(range[6].day, today)}</p>
              <WindowArrows page={shownWeek} pages={weeks} onPage={setWeek} />
            </div>
          )}
          <button type="button" className="view-toggle" onClick={() => setView(view === 'map' ? 'both' : 'map')}>
            {view === 'map' ? <><List className="size-4" />List</> : <><MapIcon className="size-4" />Map</>}
          </button>
          {view === 'list' && <button type="button" className="show-map" onClick={() => setView('both')}><ChevronLeft className="size-4" />Show map</button>}
          <span className="sr-only" role="status">{pending ? 'Updating results' : `${total} doctors found`}</span>
        </div>

        <div className="results-list" aria-busy={pending}>
          {notice && <div className="results-notice">{notice}</div>}
          {doctors.length > 0 ? (
            <ul>
              {doctors.map((doctor, index) => (
                <Fragment key={doctor.id}>
                  <DoctorResultRow
                    doctor={doctor}
                    today={today}
                    page={shownWeek}
                    visit={video && !home ? 'video' : home && !video ? 'home_visit' : undefined}
                    onPoint={setPointed}
                  />
                  {sponsored && index === Math.min(2, doctors.length - 1) && <li className="results-sponsored">{sponsored}</li>}
                </Fragment>
              ))}
            </ul>
          ) : empty}
          {pages > 1 && doctors.length > 0 && (
            <nav aria-label="Result pages" className="results-pages">
              {page > 1 && <Link className="care-secondary" href={pageHref(page - 1)}>Previous page</Link>}
              <p>Page {page} of {pages}</p>
              {page < pages && <Link className="care-secondary" href={pageHref(page + 1)}>Next page</Link>}
            </nav>
          )}
        </div>

        <aside className="results-map" aria-label="Areas on a map">
          {showMap && (
            <AreaMap
              areas={areas}
              selected={selectedArea}
              highlighted={pointed}
              onSelect={(pinCode) => { set('area', pinCode === selectedArea ? '' : pinCode); if (!wide) setView('both') }}
            />
          )}
          <div className="map-actions">
            {view === 'map'
              ? <button type="button" onClick={() => setView('both')}>Show list<ChevronRight className="size-4" /></button>
              : <button type="button" onClick={() => setView('map')}><ChevronLeft className="size-4" />Expand map</button>}
            <button type="button" onClick={() => setView('list')}>Hide map</button>
          </div>
          <p className="map-note">
            Pins show areas, not exact clinic addresses. Map © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors.
            {selectedArea && <> <button type="button" onClick={() => clear('area')}>Show all areas</button></>}
          </p>
        </aside>
      </div>
    </div>
  )
}

/** True beside-the-list width. False on the server, so no map loads there or on a phone until asked. */
function useWide() {
  const [wide, setWide] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)')
    const update = () => setWide(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return wide
}
