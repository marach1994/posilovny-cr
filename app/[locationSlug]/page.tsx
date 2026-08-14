import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { GymList } from '@/components/GymList'
import { Map } from '@/components/Map'
import { pluralizeGyms, locationUrl } from '@/lib/utils'
import type { Metadata } from 'next'
import Link from 'next/link'

export const revalidate = 86400 // 24 hours

type Props = { params: Promise<{ locationSlug: string }> }

async function resolveLocation(rawSlug: string) {
  // URL format: posilovny-{slug}
  if (!rawSlug.startsWith('posilovny-')) return null
  const slug = rawSlug.replace('posilovny-', '')

  // Try each location type
  // County slugs have "okres-" prefix in the location table
  const location = await prisma.location.findFirst({
    where: {
      OR: [
        { slug, type: 'region' },
        { slug: `okres-${slug}`, type: 'county' },
        { slug, type: 'county' },
        { slug, type: 'city' },
        { slug, type: 'district' },
      ],
    },
  })

  return location
}

function getGymFilter(location: { slug: string; type: string }) {
  switch (location.type) {
    case 'region': return { regionSlug: location.slug }
    case 'county': return { countySlug: location.slug }
    case 'city': return { citySlug: location.slug }
    case 'district': return { districtSlug: location.slug }
    default: return { citySlug: location.slug }
  }
}

async function getBreadcrumbs(location: { slug: string; type: string; name: string; parentSlug: string | null }) {
  const crumbs: Array<{ label: string; href?: string }> = [{ label: 'Domů', href: '/' }]

  if (location.type === 'county' || location.type === 'city' || location.type === 'district') {
    // Find parent chain
    if (location.parentSlug) {
      const parent = await prisma.location.findFirst({ where: { slug: location.parentSlug } })
      if (parent) {
        if (parent.parentSlug) {
          const grandparent = await prisma.location.findFirst({ where: { slug: parent.parentSlug } })
          if (grandparent) {
            crumbs.push({ label: grandparent.name, href: `/posilovny-${grandparent.slug}` })
          }
        }
        crumbs.push({ label: parent.name, href: `/posilovny-${parent.slug}` })
      }
    }
  }

  crumbs.push({ label: location.name })
  return crumbs
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locationSlug } = await params
  const location = await resolveLocation(locationSlug)
  if (!location) return {}

  return {
    title: `Posilovny ${location.name} - ${pluralizeGyms(location.gymCount)} | PosilovnyČR`,
    description: `Kompletní seznam posiloven v ${location.name}. Najděte fitness centra s hodnocením, otevírací dobou a kontakty.`,
    alternates: { canonical: locationUrl(location.slug, location.type) },
  }
}

export async function generateStaticParams() {
  const locations = await prisma.location.findMany()
  return locations.map(l => {
    const prefix = l.type === 'county' && !l.slug.startsWith('okres-') ? 'posilovny-okres-' : 'posilovny-'
    return { locationSlug: `${prefix}${l.slug}` }
  })
}

export default async function LocationPage({ params }: Props) {
  const { locationSlug } = await params
  const location = await resolveLocation(locationSlug)
  if (!location) notFound()

  const filter = getGymFilter(location)
  const gyms = await prisma.gym.findMany({
    where: { ...filter, isGym: true },
    orderBy: { googleRating: 'desc' },
  })

  const breadcrumbs = await getBreadcrumbs(location)

  // Get sub-locations if applicable
  const subLocations = await prisma.location.findMany({
    where: { parentSlug: location.slug },
    orderBy: { name: 'asc' },
  })

  const markers = gyms.map(g => ({ lat: g.latitude, lng: g.longitude, title: g.name }))

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumbs items={breadcrumbs} />

      <h1 className="text-3xl sm:text-4xl font-bold mb-2">Posilovny {location.name}</h1>
      <p className="text-text-muted mb-8">Nalezeno {pluralizeGyms(gyms.length)}</p>

      {markers.length > 0 && (
        <div className="mb-8">
          <Map markers={markers} />
        </div>
      )}

      {subLocations.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold mb-4">
            {location.type === 'region' ? 'Okresy' : location.type === 'county' ? 'Města' : 'Městské části'}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {subLocations.map(sub => (
              <Link
                key={sub.slug}
                href={`/posilovny-${sub.slug}`}
                className="bg-bg-card border border-border rounded-lg p-3 hover:border-neon-cyan/50 transition no-underline text-sm"
              >
                <span className="text-text-primary">{sub.name}</span>
                <span className="text-text-muted ml-1">({sub.gymCount})</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {gyms.length > 0 ? (
        <GymList gyms={gyms} />
      ) : (
        <div className="text-center py-16">
          <p className="text-xl text-text-muted mb-4">Žádné posilovny nenalezeny v {location.name}</p>
          <Link href="/" className="text-neon-cyan hover:underline">Zpět na hlavní stránku</Link>
        </div>
      )}
    </div>
  )
}
