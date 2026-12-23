'use client'

import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { useEffect, useRef, useState } from 'react'
import AreaList, { type AreaChoice } from '@/components/area-list'
import type { AreaPin } from '@/lib/db/sql'

/** Closer than this on screen and two pins would cover each other. */
const TOUCHING = 34

/**
 * Pins stand at the centre of an area, never at a clinic: that is all we
 * hold. Load it with next/dynamic and ssr: false, because Leaflet reads
 * `window` as soon as it is imported.
 */
export default function AreaMap({ areas, selected, highlighted, onSelect }: AreaChoice) {
  const box = useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<L.Map | null>(null)
  const [failed, setFailed] = useState(false)
  const pins = useRef(new Map<string, HTMLElement>())
  const select = useRef(onSelect)
  useEffect(() => { select.current = onSelect })

  useEffect(() => {
    if (!box.current) return
    const animate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    /* The wheel scrolls the results beside it, so zooming is on the buttons. */
    const next = L.map(box.current, { zoomControl: false, attributionControl: false, scrollWheelZoom: false, zoomAnimation: animate, fadeAnimation: animate })
    L.control.zoom({ position: 'topright' }).addTo(next)
    let loaded = false, errors = 0
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      /* The site sends no referrer to other hosts, and OpenStreetMap refuses
         tiles without one. This sends the site's address, not the search. */
      referrerPolicy: 'strict-origin-when-cross-origin',
    })
      .on('tileload', () => { loaded = true })
      .on('tileerror', () => { if (!loaded && ++errors >= 3) setFailed(true) })
      .addTo(next)
    const resized = new ResizeObserver(() => next.invalidateSize())
    resized.observe(box.current)
    setMap(next)
    return () => { resized.disconnect(); next.remove() }
  }, [])

  const key = areas.map((area) => `${area.pin_code}:${area.doctor_count}`).join()

  useEffect(() => {
    if (!map) return
    if (areas.length) map.fitBounds(L.latLngBounds(areas.map((area) => [area.lat, area.lng])), { padding: [56, 56], maxZoom: 13 })
    else map.setView([19.076, 72.8777], 10)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key])

  useEffect(() => {
    if (!map) return
    const layer = L.layerGroup().addTo(map)
    function draw() {
      layer.clearLayers()
      pins.current.clear()
      const groups: { at: L.Point; areas: AreaPin[] }[] = []
      for (const area of areas) {
        const at = map!.latLngToLayerPoint([area.lat, area.lng])
        const near = groups.find((group) => group.at.distanceTo(at) < TOUCHING)
        if (near) near.areas.push(area)
        else groups.push({ at, areas: [area] })
      }
      for (const group of groups) {
        const count = group.areas.reduce((sum, area) => sum + area.doctor_count, 0)
        const on = group.areas.some((area) => area.pin_code === selected)
        const names = group.areas.map((area) => area.name).join(', ')
        const marker = L.marker([group.areas[0].lat, group.areas[0].lng], {
          title: names,
          icon: L.divIcon({ className: `area-pin${on ? ' is-selected' : ''}`, html: `<span>${Number(count)}</span>`, iconSize: [44, 44] }),
        }).addTo(layer)
        const element = marker.getElement()
        element?.setAttribute('role', 'button')
        element?.setAttribute('aria-label', `${names}: ${count} ${count === 1 ? 'doctor' : 'doctors'}${group.areas.length > 1 ? '. Zoom in to separate these areas' : ''}`)
        const choose = () => {
          if (group.areas.length === 1) select.current(group.areas[0].pin_code)
          else map!.fitBounds(L.latLngBounds(group.areas.map((area) => [area.lat, area.lng])), { padding: [80, 80], maxZoom: 16 })
        }
        marker.on('click', choose).on('keypress', (event) => {
          if ((event as L.LeafletKeyboardEvent).originalEvent.key === 'Enter') choose()
        })
        if (element) for (const area of group.areas) pins.current.set(area.pin_code, element)
      }
    }
    draw()
    map.on('zoomend', draw)
    return () => { map.off('zoomend', draw); layer.remove() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key, selected])

  useEffect(() => {
    for (const [pin, element] of pins.current) if (pin !== highlighted) element.classList.remove('is-highlighted')
    if (highlighted) pins.current.get(highlighted)?.classList.add('is-highlighted')
  }, [highlighted])

  if (failed) return <AreaList areas={areas} selected={selected} onSelect={onSelect} />
  return <div ref={box} className="area-map" role="region" aria-label="Map of areas with doctors" />
}
