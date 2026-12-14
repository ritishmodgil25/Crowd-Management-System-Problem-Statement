import { RANGE_OPTIONS, type RangePreset } from '../lib/timeRanges'
import { CalendarIcon, ChevronDownIcon } from './icons'

interface RangeSelectProps {
  value: RangePreset
  onChange: (value: RangePreset) => void
}

/** Chart range picker. Summary cards always compare today with yesterday, whatever is selected. */
export default function RangeSelect({ value, onChange }: RangeSelectProps) {
  return (
    <label className="relative flex items-center">
      <span className="sr-only">Chart range</span>
      <CalendarIcon className="pointer-events-none absolute left-5 h-6 w-6" />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as RangePreset)}
        className="h-[50px] w-[250px] appearance-none rounded border border-neutral-300 bg-white pr-10 pl-13 text-lg text-ink focus:ring-2 focus:ring-primary/40 focus:outline-none"
      >
        {RANGE_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-3 h-4 w-4 text-muted" />
    </label>
  )
}
