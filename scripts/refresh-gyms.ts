import { PrismaClient } from '@prisma/client'
import { getPlaceDetails, getPhotoUrl } from '../lib/google-places'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient({ datasourceUrl: process.env.DATABASE_URL })

const logDir = path.join(process.cwd(), 'logs')
if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true })
const logFile = path.join(logDir, 'refresh-errors.log')

async function main() {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

  const gymsToRefresh = await prisma.gym.findMany({
    where: { lastSynced: { lt: sevenDaysAgo } },
    orderBy: { lastSynced: 'asc' },
  })

  console.log(`Found ${gymsToRefresh.length} gyms to refresh`)

  let refreshed = 0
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
      if (refreshed % 50 === 0) {
        console.log(`Refreshed ${refreshed}/${gymsToRefresh.length} gyms`)
      }
    } catch (err) {
      const msg = `[${new Date().toISOString()}] [${gym.name}] ${err instanceof Error ? err.message : 'Unknown'}\n`
      fs.appendFileSync(logFile, msg)
    }
  }

  console.log(`\nRefreshed ${refreshed}/${gymsToRefresh.length} gyms`)
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
