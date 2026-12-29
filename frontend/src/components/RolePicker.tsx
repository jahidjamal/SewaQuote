import type { ChangeEvent } from 'react'

const roles = [
  { value: 'customer', label: 'Get services' },
  { value: 'provider', label: 'Offer my services' },
]

type Props = { value: string; onChange: (e: ChangeEvent<HTMLInputElement>) => void }

export default function RolePicker({ value, onChange }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {roles.map((r) => (
        <label
          key={r.value}
          className={`cursor-pointer rounded-lg border p-3 text-center text-sm font-semibold ${
            value === r.value ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-300'
          }`}
        >
          <input type="radio" name="role" value={r.value} checked={value === r.value} onChange={onChange} className="sr-only" />
          {r.label}
        </label>
      ))}
    </div>
  )
}
