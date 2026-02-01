import Link from 'next/link'
import Image from 'next/image'
import { Rating } from './Rating'
import { OpeningHours } from './OpeningHours'

type GymCardProps = {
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

export function GymCard({ slug, name, address, phone, website, googleRating, googleReviewCount, photos, openingHours }: GymCardProps) {
  const photoArray = Array.isArray(photos) ? photos : []
  const thumbnail = photoArray[0] as string | undefined

  return (
    <div className="bg-bg-card border border-border rounded-xl overflow-hidden hover:border-neon-cyan/30 transition">
      <div className="flex flex-col sm:flex-row">
        {thumbnail && (
          <div className="sm:w-48 h-40 sm:h-auto relative shrink-0">
            <Image src={thumbnail} alt={name} fill className="object-cover" sizes="192px" />
          </div>
        )}
        <div className="p-4 flex-1 min-w-0">
          <Link href={`/posilovna/${slug}`} className="text-lg font-bold text-text-primary hover:text-neon-cyan no-underline">
            {name}
          </Link>
          <Rating rating={googleRating} reviewCount={googleReviewCount} />
          <p className="text-text-muted text-sm mt-1">{address}</p>

          <div className="flex flex-wrap gap-3 mt-2 text-sm">
            {phone && (
              <a href={`tel:${phone}`} className="text-neon-cyan hover:underline">
                {phone}
              </a>
            )}
            {website && (
              <a href={website} target="_blank" rel="noopener noreferrer" className="text-neon-cyan hover:underline">
                Web
              </a>
            )}
          </div>

          {openingHours ? (
            <div className="mt-2">
              <OpeningHours hours={openingHours} />
            </div>
          ) : null}

          <Link
            href={`/posilovna/${slug}`}
            className="inline-block mt-3 text-sm px-4 py-1.5 border border-neon-cyan text-neon-cyan rounded-lg hover:bg-neon-cyan hover:text-bg-primary transition no-underline"
          >
            Zobrazit detail
          </Link>
        </div>
      </div>
    </div>
  )
}
