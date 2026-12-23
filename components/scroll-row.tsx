'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

/** A heading with a native, snapping sideways list and arrows that page through it. */
export function ScrollRow({ heading, label, children }: { heading: ReactNode; label: string; children: ReactNode }) {
  const list = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  useEffect(() => {
    const el = list.current
    if (!el) return
    const measure = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 })
    measure()
    el.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => { el.removeEventListener('scroll', measure); window.removeEventListener('resize', measure) }
  }, [])
  function page(direction: 1 | -1) {
    const el = list.current
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el?.scrollBy({ left: direction * el.clientWidth * .8, behavior: still ? 'auto' : 'smooth' })
  }
  return <>
    <div className="band-head">{heading}<div className="scroll-arrows">
      <button type="button" aria-label="Show earlier in the list" disabled={edge.start} onClick={() => page(-1)}><ChevronLeft className="size-6" /></button>
      <button type="button" aria-label="Show more" disabled={edge.end} onClick={() => page(1)}><ChevronRight className="size-6" /></button>
    </div></div>
    <div ref={list} className="scroll-row" role="group" aria-label={label}>{children}</div>
  </>
}
