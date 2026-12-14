import { useSearchParams } from 'react-router-dom'
import { DEFAULT_RANGE, RANGE_OPTIONS, type RangePreset } from '../lib/timeRanges'

/** Chart range, stored in the `range` URL parameter. */
export function useRangeParam() {
  const [params, setParams] = useSearchParams()
  const raw = params.get('range')
  const range: RangePreset = RANGE_OPTIONS.some((o) => o.value === raw)
    ? (raw as RangePreset)
    : DEFAULT_RANGE

  function setRange(next: RangePreset) {
    setParams(
      (prev) => {
        const updated = new URLSearchParams(prev)
        updated.set('range', next)
        updated.delete('page') // a different window has different pages
        return updated
      },
      { replace: true },
    )
  }

  return { range, setRange }
}
