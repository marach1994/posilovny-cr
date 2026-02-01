import { PrismaClient } from '@prisma/client'
import locationsData from '../data/locations.json'

const prisma = new PrismaClient({ datasourceUrl: process.env.DATABASE_URL })

async function main() {
  console.log('Seeding locations...')

  // Regions
  for (const region of locationsData.regions) {
    await prisma.location.upsert({
      where: { slug: region.slug },
      update: { name: region.name },
      create: { name: region.name, slug: region.slug, type: 'region' },
    })
  }
  console.log(`Seeded ${locationsData.regions.length} regions`)

  // Counties
  for (const county of locationsData.counties) {
    await prisma.location.upsert({
      where: { slug: county.slug },
      update: { name: county.name, parentSlug: county.region },
      create: { name: county.name, slug: county.slug, type: 'county', parentSlug: county.region },
    })
  }
  console.log(`Seeded ${locationsData.counties.length} counties`)

  // Cities
  for (const city of locationsData.cities) {
    await prisma.location.upsert({
      where: { slug: city.slug },
      update: { name: city.name, parentSlug: city.county },
      create: { name: city.name, slug: city.slug, type: 'city', parentSlug: city.county },
    })
  }
  console.log(`Seeded ${locationsData.cities.length} cities`)

  // Districts
  for (const district of locationsData.districts) {
    await prisma.location.upsert({
      where: { slug: district.slug },
      update: { name: district.name, parentSlug: district.city },
      create: { name: district.name, slug: district.slug, type: 'district', parentSlug: district.city },
    })
  }
  console.log(`Seeded ${locationsData.districts.length} districts`)

  console.log('Done!')
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
