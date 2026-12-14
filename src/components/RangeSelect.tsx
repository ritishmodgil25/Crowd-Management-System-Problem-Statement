import { RANGE_OPTIONS, type RangePreset } from '../lib/timeRanges'

interface RangeSelectProps {
  value: RangePreset
  onChange: (value: RangePreset) => void
}

/** Chart range picker. Summary cards always compare today with yesterday, whatever is selected. */
export default function RangeSelect({ value, onChange }: RangeSelectProps) {
  return (
    <label className="flex items-center gap-2 text-sm text-slate-600">
      <span>Chart range</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as RangePreset)}
        className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300"
      >
        {RANGE_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}
