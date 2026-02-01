import Link from 'next/link'
import { pluralizeGyms } from '@/lib/utils'

type RegionItem = { name: string; slug: string; gymCount: number }

export function RegionGrid({ regions }: { regions: RegionItem[] }) {
  return (
    <section className="mb-16">
      <h2 className="text-2xl font-bold mb-6">Kraje České republiky</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {regions.map(r => (
          <Link
            key={r.slug}
            href={`/posilovny-${r.slug}`}
            className="bg-bg-card border border-border rounded-xl p-5 hover:border-neon-cyan/50 transition no-underline group"
          >
            <div className="font-semibold text-text-primary group-hover:text-neon-cyan transition">{r.name}</div>
            <div className="text-text-muted text-sm mt-1">{pluralizeGyms(r.gymCount)}</div>
          </Link>
        ))}
      </div>
    </section>
  )
}
