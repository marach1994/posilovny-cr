import { PrismaClient } from '@prisma/client'
import { searchPlaces, getPlaceDetails, getPhotoUrl } from '../lib/google-places'
import { slugify } from '../lib/slugify'
import locationsData from '../data/locations.json'
import * as fs from 'fs'
import * as path from 'path'

const prisma = new PrismaClient({ datasourceUrl: process.env.DATABASE_URL })

const logDir = path.join(process.cwd(), 'logs')
if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true })
const logFile = path.join(logDir, 'import-errors.log')

function logError(city: string, message: string) {
  const line = `[${new Date().toISOString()}] [${city}] ${message}\n`
  fs.appendFileSync(logFile, line)
  console.error(`  ERROR: ${message}`)
}

// Build a lookup from city slug to city data
const cityLookup = new Map(locationsData.cities.map(c => [c.slug, c]))

async function importCity(city: typeof locationsData.cities[0]) {
  console.log(`\nImporting: ${city.name}...`)

  const allPlaceIds = new Set<string>()

  // Base queries for the city
  const queries = [
    { q: `${city.name} gym`, type: 'gym' },
    { q: `${city.name} fitness center`, type: 'fitness_center' },
    { q: `${city.name} posilovna`, type: 'gym' },
    { q: `${city.name} fitness`, type: 'gym' },
    { q: `${city.name} fitko`, type: 'gym' },
    { q: `posilovna ${city.name}`, type: 'fitness_center' },
    { q: `fitness centrum ${city.name}`, type: 'fitness_center' },
  ]

  // Add district-level queries for cities with districts
  const cityDistricts = locationsData.districts.filter(d => d.city === city.slug)
  for (const district of cityDistricts) {
    queries.push(
      { q: `${district.name} posilovna`, type: 'gym' },
      { q: `${district.name} fitness`, type: 'fitness_center' },
    )
  }

  for (const { q, type } of queries) {
    try {
      const results = await searchPlaces(q, type)
      for (const place of results) {
        if (allPlaceIds.has(place.place_id)) continue
        allPlaceIds.add(place.place_id)

        // Check if already in DB
        const existing = await prisma.gym.findUnique({ where: { googlePlaceId: place.place_id } })
        if (existing) continue

        try {
          const details = await getPlaceDetails(place.place_id)

          const photos = details.photos
            ? details.photos.slice(0, 3).map(p => getPhotoUrl(p.photo_reference))
            : []

          const reviews = details.reviews
            ? details.reviews.slice(0, 5).map(r => ({
                author_name: r.author_name,
                rating: r.rating,
                text: r.text,
                time: r.time,
              }))
            : []

          const gymSlug = slugify(`${details.name}-${city.name}`)

          // Check slug uniqueness
          let finalSlug = gymSlug
          let suffix = 2
          while (await prisma.gym.findUnique({ where: { slug: finalSlug } })) {
            finalSlug = `${gymSlug}-${suffix}`
            suffix++
          }

          // Find district if applicable
          let district: string | undefined
          let districtSlug: string | undefined
          const cityDistricts = locationsData.districts.filter(d => d.city === city.slug)
          if (cityDistricts.length > 0) {
            // Try to match district from address
            for (const d of cityDistricts) {
              if (details.formatted_address.toLowerCase().includes(d.name.toLowerCase())) {
                district = d.name
                districtSlug = d.slug
                break
              }
            }
          }

          // Find region name
          const region = locationsData.regions.find(r => r.slug === city.region)

          // Find county name
          const county = locationsData.counties.find(c => c.slug === city.county)

          await prisma.gym.create({
            data: {
              googlePlaceId: details.place_id,
              name: details.name,
              slug: finalSlug,
              address: details.formatted_address,
              city: city.name,
              citySlug: city.slug,
              district: district ?? null,
              districtSlug: districtSlug ?? null,
              county: county?.name ?? city.county,
              countySlug: city.county,
              region: region?.name ?? city.region,
              regionSlug: city.region,
              latitude: details.geometry.location.lat,
              longitude: details.geometry.location.lng,
              phone: details.formatted_phone_number ?? null,
              website: details.website ?? null,
              googleRating: details.rating ?? null,
              googleReviewCount: details.user_ratings_total ?? null,
              openingHours: details.opening_hours ?? undefined,
              photos,
              reviews,
              types: details.types ?? [],
            },
          })
        } catch (err) {
          logError(city.name, `Place ${place.place_id}: ${err instanceof Error ? err.message : 'Unknown'}`)
        }
      }
    } catch (err) {
      logError(city.name, `Search "${q}": ${err instanceof Error ? err.message : 'Unknown'}`)
    }
  }

  let count = 0
  try {
    count = await prisma.gym.count({ where: { citySlug: city.slug } })
  } catch {
    // DB temporarily unavailable, continue
  }
  console.log(`  Imported ${count} gyms from ${city.name}`)
  return count
}

async function updateLocationCounts() {
  console.log('\nUpdating location gym counts...')

  const locations = await prisma.location.findMany()

  for (const loc of locations) {
    let count = 0
    switch (loc.type) {
      case 'region':
        count = await prisma.gym.count({ where: { regionSlug: loc.slug } })
        break
      case 'county':
        count = await prisma.gym.count({ where: { countySlug: loc.slug } })
        break
      case 'city':
        count = await prisma.gym.count({ where: { citySlug: loc.slug } })
        break
      case 'district':
        count = await prisma.gym.count({ where: { districtSlug: loc.slug } })
        break
    }
    await prisma.location.update({ where: { id: loc.id }, data: { gymCount: count } })
  }
}

async function main() {
  console.log('Starting gym import...')

  let totalGyms = 0
  for (const city of locationsData.cities) {
    const count = await importCity(city)
    totalGyms += count
  }

  await updateLocationCounts()

  const finalCount = await prisma.gym.count()
  console.log(`\n=== Import Complete ===`)
  console.log(`Total imported: ${finalCount} gyms across ${locationsData.cities.length} cities`)
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
