import type { MetadataRoute } from 'next'
import { prisma } from '@/lib/prisma'
import { SITE_URL, locationUrl } from '@/lib/utils'

export const revalidate = 86400 // 24 hodin

// Priorita listing stránek podle typu lokace
const LOCATION_PRIORITY: Record<string, number> = {
  region: 0.9,
  county: 0.8,
  city: 0.8,
  district: 0.7,
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [locations, gyms, lastSync] = await Promise.all([
    // Lokace bez posiloven do sitemapy nepatří - byla by to prázdná stránka
    prisma.location.findMany({
      where: { gymCount: { gt: 0 } },
      select: { slug: true, type: true },
    }),
    prisma.gym.findMany({
      where: { isGym: true },
      select: { slug: true, updatedAt: true },
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.gym.aggregate({ _max: { updatedAt: true } }),
  ])

  // Listing stránky se mění při každém refreshi dat posiloven
  const listingLastModified = lastSync._max.updatedAt ?? new Date()

  return [
    {
      url: `${SITE_URL}/`,
      lastModified: listingLastModified,
      changeFrequency: 'weekly',
      priority: 1,
    },
    ...locations.map(l => ({
      url: `${SITE_URL}${locationUrl(l.slug, l.type)}`,
      lastModified: listingLastModified,
      changeFrequency: 'weekly' as const,
      priority: LOCATION_PRIORITY[l.type] ?? 0.7,
    })),
    ...gyms.map(g => ({
      url: `${SITE_URL}/posilovna/${g.slug}`,
      lastModified: g.updatedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ]
}
