'use client'

import { useId, useRef, type ReactNode } from 'react'
import { ChevronDown, X } from 'lucide-react'

/**
 * A round filter button that opens a small menu. The native popover supplies
 * Escape, click-away, focus return and the top layer; the only script is
 * placing it under its button. On a phone the stylesheet pins it to the
 * bottom of the screen instead.
 */
export function FilterMenu({
  label,
  value,
  onClear,
  children,
}: {
  label: string
  /** What is chosen, shown in place of the label. Empty when nothing is. */
  value?: string
  onClear?: () => void
  children: ReactNode
}) {
  const id = useId()
  const pill = useRef<HTMLSpanElement>(null)
  return (
    <>
      <span ref={pill} className="pill" data-on={Boolean(value)}>
        <button type="button" popoverTarget={id} aria-label={value ? `${label}: ${value}` : undefined}>
          {value || label}
          {!(value && onClear) && <ChevronDown className="size-4" aria-hidden="true" />}
        </button>
        {value && onClear && (
          <button type="button" className="pill-clear" aria-label={`Clear ${label.toLowerCase()}`} onClick={onClear}>
            <X className="size-4" />
          </button>
        )}
      </span>
      <div
        id={id}
        popover="auto"
        className="filter-menu"
        role="dialog"
        aria-label={label}
        onBeforeToggle={(event) => {
          if (event.newState !== 'open' || !pill.current) return
          const box = pill.current.getBoundingClientRect()
          const left = Math.max(16, Math.min(box.left, document.documentElement.clientWidth - 336))
          event.currentTarget.style.setProperty('--menu-x', `${left + window.scrollX}px`)
          event.currentTarget.style.setProperty('--menu-y', `${box.bottom + window.scrollY + 8}px`)
        }}
      >
        <div className="filter-menu-head">
          <h2>{label}</h2>
          <button type="button" popoverTarget={id} popoverTargetAction="hide">Done</button>
        </div>
        <div className="filter-menu-body">{children}</div>
      </div>
    </>
  )
}

export function FilterOption({
  type,
  name,
  label,
  checked,
  onChange,
}: {
  type: 'checkbox' | 'radio'
  name?: string
  label: string
  checked: boolean
  onChange: () => void
}) {
  return (
    <label className="filter-option">
      <input type={type} name={name} checked={checked} onChange={onChange} />
      <span>{label}</span>
    </label>
  )
}
