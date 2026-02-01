'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function SearchBar({ compact }: { compact?: boolean }) {
  const router = useRouter()
  const [query, setQuery] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const q = query.trim()
    if (q) router.push(`/hledat?q=${encodeURIComponent(q)}`)
  }

  return (
    <form onSubmit={handleSubmit} className="flex">
      <input
        type="text"
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Hledat posilovnu nebo město..."
        className={`flex-1 bg-bg-card border border-border rounded-l-lg px-4 text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neon-cyan ${compact ? 'py-2 text-sm' : 'py-3'}`}
      />
      <button
        type="submit"
        className={`bg-neon-cyan text-bg-primary font-semibold rounded-r-lg px-6 hover:brightness-110 transition ${compact ? 'py-2 text-sm' : 'py-3'}`}
      >
        Hledat
      </button>
    </form>
  )
}
