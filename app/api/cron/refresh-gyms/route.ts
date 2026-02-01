import { prisma } from '@/lib/prisma'
import { getPlaceDetails, getPhotoUrl } from '@/lib/google-places'
import { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 })
  }

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  const gymsToRefresh = await prisma.gym.findMany({
    where: { lastSynced: { lt: sevenDaysAgo } },
    orderBy: { lastSynced: 'asc' },
    take: 100,
  })

  let refreshed = 0
  const errors: string[] = []

  for (const gym of gymsToRefresh) {
    try {
      const details = await getPlaceDetails(gym.googlePlaceId)

      const photos = details.photos
        ? details.photos.slice(0, 3).map(p => getPhotoUrl(p.photo_reference))
        : undefined

      const reviews = details.reviews
        ? details.reviews.slice(0, 5).map(r => ({
            author_name: r.author_name,
            rating: r.rating,
            text: r.text,
            time: r.time,
          }))
        : undefined

      await prisma.gym.update({
        where: { id: gym.id },
        data: {
          googleRating: details.rating ?? null,
          googleReviewCount: details.user_ratings_total ?? null,
          phone: details.formatted_phone_number ?? null,
          website: details.website ?? null,
          openingHours: details.opening_hours ?? undefined,
          photos: photos ?? undefined,
          reviews: reviews ?? undefined,
          lastSynced: new Date(),
        },
      })

      refreshed++
    } catch (err) {
      errors.push(`${gym.name}: ${err instanceof Error ? err.message : 'Unknown error'}`)
    }
  }

  return Response.json({
    success: true,
    refreshed,
    total: gymsToRefresh.length,
    errors: errors.length > 0 ? errors : undefined,
  })
}
