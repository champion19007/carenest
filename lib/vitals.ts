/** Readings a clinician measured and signed. Free text, shown as written and never interpreted. */
const FIELDS = [
  ['pulse', 'Pulse', 'bpm'],
  ['bloodPressure', 'Blood pressure', 'mmHg'],
  ['temperature', 'Temperature', ''],
  ['oxygen', 'Oxygen', '%'],
  ['respiratoryRate', 'Breathing rate', '/min'],
  ['weight', 'Weight', ''],
  ['height', 'Height', ''],
] as const

export type Reading = { key: string; label: string; value: string; unit: string }
export type PersonVitals = { id: string; who: string; at: string; readings: Reading[] }
type Source = { id: string; collection: string; body: Record<string, unknown>; created_at: string; supersedes: string | null }

/**
 * The latest signed set per person, newest first.
 *
 * An amended note replaces the one it supersedes entirely. If the amendment
 * dropped the readings they were withdrawn, so falling back to the older note
 * would show a patient a number their doctor took back.
 *
 * A unit is added only to a bare number, and only where the chart field allows
 * one reading of it: temperature, weight and height may be in either system,
 * so those stay exactly as the clinician typed them.
 */
export function latestVitals(records: Source[]): PersonVitals[] {
  const replaced = new Set(records.map(record => record.supersedes).filter(Boolean))
  const people = new Map<string, PersonVitals>()
  for (const record of [...records].sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at))) {
    const id = String(record.body.subjectId ?? ''), vitals = record.body.vitals
    if (record.collection !== 'chart_notes' || replaced.has(record.id) || people.has(id)) continue
    if (!vitals || typeof vitals !== 'object' || Array.isArray(vitals)) continue
    const readings = FIELDS.flatMap(([key, label, unit]) => {
      const value = String((vitals as Record<string, unknown>)[key] ?? '').trim()
      return value ? [{ key, label, value, unit: /^\d+(\.\d+)?(\s*\/\s*\d+)?$/.test(value) ? unit : '' }] : []
    })
    if (readings.length) people.set(id, { id, who: String(record.body.patientName ?? 'You'), at: new Date(record.created_at).toISOString(), readings })
  }
  return [...people.values()]
}
