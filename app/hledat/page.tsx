import { prisma } from '@/lib/prisma'
import { GymList } from '@/components/GymList'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import Link from 'next/link'
import { pluralizeGyms } from '@/lib/utils'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

type Props = { searchParams: Promise<{ q?: string }> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = await searchParams
  return {
    title: q ? `Výsledky hledání: ${q} | PosilovnyČR` : 'Hledání | PosilovnyČR',
    // Výsledky hledání jsou duplicitní obsah nad listingy - neindexovat,
    // ale odkazy následovat (crawler musí stránku načíst, aby noindex viděl)
    robots: { index: false, follow: true },
  }
}

export default async function SearchPage({ searchParams }: Props) {
  const { q } = await searchParams
  const query = q?.trim() || ''

  if (!query) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 text-center">
        <h1 className="text-2xl font-bold mb-4">Vyhledávání</h1>
        <p className="text-text-muted">Zadejte název posilovny nebo města do vyhledávacího pole.</p>
      </div>
    )
  }

  const [locations, gyms] = await Promise.all([
    prisma.location.findMany({
      where: {
        name: { contains: query, mode: 'insensitive' },
        type: { in: ['city', 'region', 'county'] },
        gymCount: { gt: 0 },
      },
      orderBy: { gymCount: 'desc' },
      take: 10,
    }),
    prisma.gym.findMany({
      where: {
        isGym: true,
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { city: { contains: query, mode: 'insensitive' } },
          { address: { contains: query, mode: 'insensitive' } },
        ],
      },
      orderBy: { googleRating: 'desc' },
      take: 50,
    }),
  ])

  const hasResults = locations.length > 0 || gyms.length > 0

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumbs items={[{ label: 'Domů', href: '/' }, { label: `Výsledky: ${query}` }]} />

      <h1 className="text-3xl font-bold mb-6">Výsledky hledání: &quot;{query}&quot;</h1>

      {!hasResults && (
        <div className="text-center py-16">
          <p className="text-xl text-text-muted mb-4">Nenalezeno nic pro &quot;{query}&quot;</p>
          <p className="text-text-muted">Zkuste hledat &quot;Praha&quot;, &quot;fitness&quot;, &quot;posilovna&quot;...</p>
        </div>
      )}

      {locations.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold mb-4">Města a regiony</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {locations.map(loc => (
              <Link
                key={loc.slug}
                href={`/posilovny-${loc.slug}`}
                className="bg-bg-card border border-border rounded-xl p-4 hover:border-neon-cyan/50 transition no-underline"
              >
                <div className="font-semibold text-text-primary">{loc.name}</div>
                <div className="text-text-muted text-sm">{pluralizeGyms(loc.gymCount)}</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {gyms.length > 0 && (
        <section>
          <h2 className="text-xl font-bold mb-4">Posilovny ({gyms.length})</h2>
          <GymList gyms={gyms} />
        </section>
      )}
    </div>
  )
}
