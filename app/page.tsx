import { prisma } from '@/lib/prisma'
import { Hero } from '@/components/Hero'
import { Stats } from '@/components/Stats'
import { RegionGrid } from '@/components/RegionGrid'
import Link from 'next/link'
import { pluralizeGyms } from '@/lib/utils'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

const TOP_CITIES = ['praha', 'brno', 'ostrava', 'plzen', 'liberec']

export default async function HomePage() {
  const [gymCount, regions, cities] = await Promise.all([
    prisma.gym.count({ where: { isGym: true } }),
    prisma.location.findMany({ where: { type: 'region' }, orderBy: { name: 'asc' } }),
    prisma.location.findMany({ where: { type: 'city', slug: { in: TOP_CITIES } } }),
  ])

  const cityCount = await prisma.location.count({ where: { type: 'city', gymCount: { gt: 0 } } })

  return (
    <div className="mx-auto max-w-7xl px-4">
      <Hero />
      <Stats gymCount={gymCount} cityCount={cityCount} />

      <RegionGrid regions={regions.map(r => ({ name: r.name, slug: r.slug, gymCount: r.gymCount }))} />

      <section className="mb-16">
        <h2 className="text-2xl font-bold mb-6">Největší města</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {cities.map(c => (
            <Link
              key={c.slug}
              href={`/posilovny-${c.slug}`}
              className="bg-bg-card border border-border rounded-xl p-6 text-center hover:border-neon-purple/50 transition no-underline group"
            >
              <div className="text-xl font-bold text-text-primary group-hover:text-neon-purple transition">{c.name}</div>
              <div className="text-text-muted text-sm mt-1">{pluralizeGyms(c.gymCount)}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="mb-16 max-w-3xl mx-auto text-text-muted leading-relaxed">
        <h2 className="text-xl font-bold text-text-primary mb-4">Posilovny v České republice</h2>
        <p className="mb-3">
          Česká republika nabízí širokou síť posiloven a fitness center ve všech krajích. Ať už hledáte moderní fitness centrum s nejnovějším vybavením,
          nebo klasickou posilovnu zaměřenou na silový trénink, v naší databázi najdete tu pravou.
        </p>
        <p className="mb-3">
          Procházejte posilovny podle krajů, okresů nebo měst. U každé posilovny najdete hodnocení od ostatních návštěvníků,
          otevírací dobu, kontaktní údaje a fotografie.
        </p>
        <p>
          Pravidelné cvičení je důležitou součástí zdravého životního stylu. Vyberte si posilovnu ve svém okolí a začněte ještě dnes.
        </p>
      </section>
    </div>
  )
}
