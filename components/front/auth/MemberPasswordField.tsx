'use client'
import { useState } from 'react'
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline'
import { authInput, authLabel } from './MemberAuthLayout'

export default function MemberPasswordField({ id, label, value, onChange, autocomplete, placeholder, minLength, describedBy, invalid = false }: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  autocomplete: 'current-password' | 'new-password'
  placeholder: string
  minLength?: number
  describedBy?: string
  invalid?: boolean
}) {
  const [show, setShow] = useState(false)
  const Icon = show ? EyeSlashIcon : EyeIcon
  return (
    <div>
      <label htmlFor={id} className={authLabel}>{label}</label>
      <div className="relative">
        <input id={id} name={id} type={show ? 'text' : 'password'} required minLength={minLength}
          autoComplete={autocomplete} autoCapitalize="none" spellCheck={false}
          aria-describedby={describedBy} aria-invalid={invalid || undefined}
          className={`${authInput} pr-[82px] ${invalid ? 'border-red-600' : ''}`}
          value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
        <button type="button" aria-label={`${show ? '隱藏' : '顯示'}${label}`} aria-pressed={show}
          onClick={() => setShow(previous => !previous)}
          className="absolute inset-y-0 right-0 flex min-w-[72px] items-center justify-center gap-1 rounded-r-xl px-2 text-[14px] font-semibold text-[#244E3D]">
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true"/>{show ? '隱藏' : '顯示'}
        </button>
      </div>
    </div>
  )
}
