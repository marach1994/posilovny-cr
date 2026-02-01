export function Rating({ rating, reviewCount }: { rating?: number | null; reviewCount?: number | null }) {
  if (!rating) return null

  const fullStars = Math.floor(rating)
  const hasHalf = rating - fullStars >= 0.25

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex text-yellow-400">
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i}>
            {i < fullStars ? '★' : i === fullStars && hasHalf ? '★' : '☆'}
          </span>
        ))}
      </div>
      <span className="font-semibold text-text-primary">{rating.toFixed(1)}</span>
      {reviewCount != null && (
        <span className="text-text-muted text-sm">({reviewCount} hodnocení)</span>
      )}
    </div>
  )
}
