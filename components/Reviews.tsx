import { Rating } from './Rating'

type Review = {
  author_name: string
  rating: number
  text: string
  time: number
}

export function Reviews({ reviews }: { reviews: unknown }) {
  const reviewArray = Array.isArray(reviews) ? (reviews as Review[]) : []
  if (reviewArray.length === 0) return null

  return (
    <section>
      <h2 className="text-xl font-bold mb-4">Recenze</h2>
      <div className="space-y-4">
        {reviewArray.slice(0, 5).map((r, i) => (
          <div key={i} className="bg-bg-card border border-border rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-semibold text-text-secondary">{r.author_name}</span>
              <span className="text-text-muted text-xs">
                {new Date(r.time * 1000).toLocaleDateString('cs')}
              </span>
            </div>
            <Rating rating={r.rating} />
            {r.text && <p className="text-text-muted text-sm mt-2">{r.text}</p>}
          </div>
        ))}
      </div>
    </section>
  )
}
