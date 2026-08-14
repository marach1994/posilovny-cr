export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  'https://posilovny-cr.vercel.app'
).replace(/\/$/, '')

/** URL listing stránky. Okresní slugy už prefix "okres-" obsahují. */
export function locationUrl(slug: string, type: string): string {
  const prefix = type === 'county' && !slug.startsWith('okres-') ? 'okres-' : ''
  return `/posilovny-${prefix}${slug}`
}

export function formatRating(rating: number | null | undefined): string {
  if (!rating) return ''
  return rating.toFixed(1)
}

export function pluralizeGyms(count: number): string {
  if (count === 1) return '1 posilovna'
  if (count >= 2 && count <= 4) return `${count} posilovny`
  return `${count} posiloven`
}

export const DAY_NAMES = [
  'Pondělí', 'Úterý', 'Středa', 'Čtvrtek', 'Pátek', 'Sobota', 'Neděle'
] as const

export type OpeningHoursData = {
  weekday_text?: string[]
  periods?: Array<{
    open: { day: number; time: string }
    close?: { day: number; time: string }
  }>
}
