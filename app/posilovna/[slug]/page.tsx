import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { Rating } from '@/components/Rating'
import { OpeningHours } from '@/components/OpeningHours'
import { PhotoGallery } from '@/components/PhotoGallery'
import { Reviews } from '@/components/Reviews'
import { Map } from '@/components/Map'
import { GymCard } from '@/components/GymCard'
import type { Metadata } from 'next'
import Link from 'next/link'

export const revalidate = 604800 // 7 days

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const gym = await prisma.gym.findUnique({ where: { slug } })
  if (!gym || !gym.isGym) return {}

  const ratingStr = gym.googleRating ? `${gym.googleRating}★` : ''
  return {
    title: `${gym.name}${ratingStr ? ` - Hodnocení ${ratingStr}` : ''} | Otevírací doba | PosilovnyČR`,
    description: `${gym.name} - Fitness centrum na ${gym.address}. Otevírací doba, kontakt, fotky a recenze.${gym.googleRating ? ` ⭐ ${gym.googleRating} (${gym.googleReviewCount} hodnocení)` : ''}`,
    alternates: { canonical: `/posilovna/${gym.slug}` },
  }
}

export async function generateStaticParams() {
  const gyms = await prisma.gym.findMany({ where: { isGym: true }, select: { slug: true } })
  return gyms.map(g => ({ slug: g.slug }))
}

function getSchemaOrg(gym: {
  name: string; address: string; city: string; latitude: number; longitude: number;
  phone?: string | null; website?: string | null; googleRating?: number | null;
  googleReviewCount?: number | null; openingHours?: unknown
}) {
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: gym.name,
    address: {
      '@type': 'PostalAddress',
      streetAddress: gym.address,
      addressLocality: gym.city,
      addressCountry: 'CZ',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: gym.latitude,
      longitude: gym.longitude,
    },
  }
  if (gym.phone) schema.telephone = gym.phone
  if (gym.website) schema.url = gym.website
  if (gym.googleRating && gym.googleReviewCount) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: gym.googleRating,
      reviewCount: gym.googleReviewCount,
    }
  }
  return schema
}

export default async function GymDetailPage({ params }: Props) {
  const { slug } = await params
  const gym = await prisma.gym.findUnique({ where: { slug } })
  // Vyřazené záznamy (wellness, obchodní centra, jóga...) nemají mít detail
  if (!gym || !gym.isGym) notFound()

  const relatedGyms = await prisma.gym.findMany({
    where: { citySlug: gym.citySlug, slug: { not: gym.slug }, isGym: true },
    orderBy: { googleRating: 'desc' },
    take: 5,
  })

  const breadcrumbs = [
    { label: 'Domů', href: '/' },
    { label: `Posilovny ${gym.city}`, href: `/posilovny-${gym.citySlug}` },
    { label: gym.name },
  ]

  const schema = getSchemaOrg(gym)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <Breadcrumbs items={breadcrumbs} />

      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold mb-2">{gym.name}</h1>
        <Rating rating={gym.googleRating} reviewCount={gym.googleReviewCount} />
        <p className="text-text-muted mt-2">{gym.address}</p>
      </div>

      <PhotoGallery photos={gym.photos} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-bg-card border border-border rounded-xl p-6">
            <h2 className="text-xl font-bold mb-4">Kontakt</h2>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <span className="text-text-muted">📍</span>
                <span>{gym.address}</span>
              </div>
              {gym.phone && (
                <div className="flex items-center gap-3">
                  <span className="text-text-muted">📞</span>
                  <a href={`tel:${gym.phone}`} className="text-neon-cyan hover:underline">{gym.phone}</a>
                </div>
              )}
              {gym.website && (
                <div className="flex items-center gap-3">
                  <span className="text-text-muted">🌐</span>
                  <a href={gym.website} target="_blank" rel="noopener noreferrer" className="text-neon-cyan hover:underline">
                    Navštívit web
                  </a>
                </div>
              )}
            </div>
          </section>

          {gym.openingHours && (
            <section className="bg-bg-card border border-border rounded-xl p-6">
              <h2 className="text-xl font-bold mb-4">Otevírací doba</h2>
              <OpeningHours hours={gym.openingHours} expandable={false} />
            </section>
          )}

          <Reviews reviews={gym.reviews} />
        </div>

        <div className="space-y-8">
          <Map
            markers={[{ lat: gym.latitude, lng: gym.longitude, title: gym.name }]}
            center={{ lat: gym.latitude, lng: gym.longitude }}
            zoom={15}
          />
        </div>
      </div>

      {relatedGyms.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold mb-4">Další posilovny v okolí</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {relatedGyms.map(rg => (
              <Link key={rg.slug} href={`/posilovna/${rg.slug}`} className="bg-bg-card border border-border rounded-xl p-4 hover:border-neon-cyan/30 transition no-underline">
                <div className="font-semibold text-text-primary">{rg.name}</div>
                <Rating rating={rg.googleRating} reviewCount={rg.googleReviewCount} />
                <div className="text-text-muted text-sm mt-1">{rg.address}</div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
