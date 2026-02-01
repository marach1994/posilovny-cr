'use client'

import { useState } from 'react'

export function OpeningHours({ hours, expandable = true }: { hours: unknown; expandable?: boolean }) {
  const [open, setOpen] = useState(!expandable)

  const data = hours as { weekday_text?: string[] } | null
  if (!data?.weekday_text?.length) return null

  const today = new Date().getDay()
  // Google returns Monday=0, JS getDay() Sunday=0, so adjust
  const todayIndex = today === 0 ? 6 : today - 1

  if (expandable && !open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="text-sm text-neon-cyan hover:underline"
      >
        {data.weekday_text[todayIndex]} ▾
      </button>
    )
  }

  return (
    <div className="text-sm">
      {expandable && (
        <button onClick={() => setOpen(false)} className="text-neon-cyan hover:underline mb-1">
          Zavřít ▴
        </button>
      )}
      <table className="w-full">
        <tbody>
          {data.weekday_text.map((line, i) => {
            const [day, ...rest] = line.split(': ')
            return (
              <tr key={i} className={i === todayIndex ? 'text-neon-green font-semibold' : 'text-text-muted'}>
                <td className="pr-4 py-0.5">{day}</td>
                <td className="py-0.5">{rest.join(': ')}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
