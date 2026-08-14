/**
 * Projde všechny záznamy v DB a nastaví Gym.isGym podle lib/classify.ts.
 *
 *   npm run classify:gyms           # náhled, nic nezapisuje
 *   npm run classify:gyms -- --apply  # zapíše isGym + přepočítá Location.gymCount
 *
 * Nic nemaže - vyřazené záznamy zůstávají v DB s isGym = false, takže se dá
 * kdykoliv doladit pravidlo a spustit znovu bez importu z Google API.
 */
import { PrismaClient } from '@prisma/client'
import { classifyGym } from '../lib/classify'

const prisma = new PrismaClient({ datasourceUrl: process.env.DATABASE_URL })
const APPLY = process.argv.includes('--apply')

async function main() {
  const gyms = await prisma.gym.findMany({
    select: { id: true, name: true, types: true, isGym: true },
  })

  const zmeny: Array<{ id: string; isGym: boolean; duvod: string }> = []
  const pocty = new Map<string, number>()

  for (const g of gyms) {
    const { isGym, duvod } = classifyGym(g)
    pocty.set(duvod, (pocty.get(duvod) ?? 0) + 1)
    zmeny.push({ id: g.id, isGym, duvod })
  }

  const ponechat = zmeny.filter(z => z.isGym).length
  console.log(`Celkem ${gyms.length}  ->  posilovny ${ponechat}  |  vyřazeno ${gyms.length - ponechat}\n`)
  console.log('=== důvody ===')
  for (const [d, p] of [...pocty].sort((a, b) => b[1] - a[1])) {
    console.log(String(p).padStart(5), d)
  }

  if (!APPLY) {
    console.log('\nNáhled - nic se nezapsalo. Spusť s --apply.')
    return
  }

  // Hromadné updaty po skupinách (isGym + důvod), ať to není 4187 dotazů
  const skupiny = new Map<string, string[]>()
  for (const z of zmeny) {
    const klic = `${z.isGym}|${z.duvod}`
    if (!skupiny.has(klic)) skupiny.set(klic, [])
    skupiny.get(klic)!.push(z.id)
  }

  for (const [klic, ids] of skupiny) {
    const [isGymStr, duvod] = klic.split('|')
    await prisma.gym.updateMany({
      where: { id: { in: ids } },
      data: { isGym: isGymStr === 'true', classifyReason: duvod },
    })
  }
  console.log('\nisGym zapsáno.')

  // Location.gymCount musí počítat jen to, co se reálně zobrazí
  const locations = await prisma.location.findMany()
  let zmenenoLokaci = 0
  for (const loc of locations) {
    const filtr =
      loc.type === 'region' ? { regionSlug: loc.slug }
      : loc.type === 'county' ? { countySlug: loc.slug }
      : loc.type === 'city' ? { citySlug: loc.slug }
      : { districtSlug: loc.slug }

    const count = await prisma.gym.count({ where: { ...filtr, isGym: true } })
    if (count !== loc.gymCount) {
      await prisma.location.update({ where: { id: loc.id }, data: { gymCount: count } })
      zmenenoLokaci++
    }
  }
  console.log(`Location.gymCount přepočítán (${zmenenoLokaci} lokací změněno).`)

  const prazdne = await prisma.location.count({ where: { gymCount: 0 } })
  console.log(`Lokací bez posiloven (nejdou do sitemapy): ${prazdne}`)
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
