import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q')?.trim()
  if (!q) return NextResponse.json({ locations: [], gyms: [] })

  const [locations, gyms] = await Promise.all([
    prisma.location.findMany({
      where: { name: { contains: q, mode: 'insensitive' } },
      orderBy: { gymCount: 'desc' },
      take: 5,
    }),
    prisma.gym.findMany({
      where: {
        isGym: true,
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { city: { contains: q, mode: 'insensitive' } },
        ],
      },
      orderBy: { googleRating: 'desc' },
      take: 10,
      select: { slug: true, name: true, city: true, googleRating: true, address: true },
    }),
  ])

  return NextResponse.json({ locations, gyms })
}
