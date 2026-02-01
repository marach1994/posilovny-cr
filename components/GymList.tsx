import { GymCard } from './GymCard'

type Gym = {
  slug: string
  name: string
  address: string
  phone?: string | null
  website?: string | null
  googleRating?: number | null
  googleReviewCount?: number | null
  photos?: unknown
  openingHours?: unknown
}

export function GymList({ gyms }: { gyms: Gym[] }) {
  return (
    <div className="space-y-4">
      {gyms.map(gym => (
        <GymCard key={gym.slug} {...gym} />
      ))}
    </div>
  )
}
