const API_KEY = process.env.GOOGLE_PLACES_API_KEY!

interface PlaceSearchResult {
  place_id: string
  name: string
  formatted_address: string
  geometry: { location: { lat: number; lng: number } }
  rating?: number
  user_ratings_total?: number
}

interface PlaceDetails {
  place_id: string
  name: string
  formatted_address: string
  formatted_phone_number?: string
  website?: string
  rating?: number
  user_ratings_total?: number
  reviews?: Array<{
    author_name: string
    rating: number
    text: string
    time: number
  }>
  photos?: Array<{ photo_reference: string }>
  opening_hours?: {
    weekday_text?: string[]
    periods?: Array<{
      open: { day: number; time: string }
      close?: { day: number; time: string }
    }>
  }
  geometry: { location: { lat: number; lng: number } }
  types?: string[]
}

async function fetchWithRetry(url: string, retries = 3): Promise<Response> {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url)
      if (res.ok) return res
    } catch {
      if (i === retries - 1) throw new Error(`Failed after ${retries} retries: ${url}`)
    }
    await new Promise(r => setTimeout(r, Math.pow(2, i) * 1000))
  }
  throw new Error('Unreachable')
}

export async function searchPlaces(query: string, type: string): Promise<PlaceSearchResult[]> {
  const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(query)}&type=${type}&language=cs&region=cz&key=${API_KEY}`
  const res = await fetchWithRetry(url)
  const data = await res.json()

  if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
    throw new Error(`Places API error: ${data.status} - ${data.error_message || ''}`)
  }

  const results: PlaceSearchResult[] = data.results || []

  // Handle pagination
  let nextPageToken = data.next_page_token
  while (nextPageToken) {
    await new Promise(r => setTimeout(r, 2000)) // Required delay for next_page_token
    const nextUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?pagetoken=${nextPageToken}&key=${API_KEY}`
    const nextRes = await fetchWithRetry(nextUrl)
    const nextData = await nextRes.json()
    results.push(...(nextData.results || []))
    nextPageToken = nextData.next_page_token
  }

  return results
}

export async function getPlaceDetails(placeId: string): Promise<PlaceDetails> {
  const fields = [
    'place_id', 'name', 'formatted_address', 'formatted_phone_number',
    'website', 'rating', 'user_ratings_total', 'reviews', 'photos',
    'opening_hours', 'geometry', 'types'
  ].join(',')

  const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=${fields}&language=cs&reviews_sort=most_relevant&key=${API_KEY}`
  const res = await fetchWithRetry(url)
  const data = await res.json()

  if (data.status !== 'OK') {
    throw new Error(`Place Details error: ${data.status} - ${data.error_message || ''}`)
  }

  return data.result
}

export function getPhotoUrl(photoReference: string, maxWidth = 800): string {
  return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=${maxWidth}&photo_reference=${photoReference}&key=${API_KEY}`
}
