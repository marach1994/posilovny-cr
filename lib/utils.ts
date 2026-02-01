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
