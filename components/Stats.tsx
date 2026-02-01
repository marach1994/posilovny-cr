export function Stats({ gymCount, cityCount }: { gymCount: number; cityCount: number }) {
  return (
    <section className="grid grid-cols-2 gap-4 max-w-lg mx-auto mb-16">
      <div className="bg-bg-card border border-border rounded-xl p-6 text-center">
        <div className="text-3xl sm:text-4xl font-bold text-neon-green">{gymCount.toLocaleString('cs')}</div>
        <div className="text-text-muted mt-1">posiloven</div>
      </div>
      <div className="bg-bg-card border border-border rounded-xl p-6 text-center">
        <div className="text-3xl sm:text-4xl font-bold text-neon-purple">{cityCount.toLocaleString('cs')}</div>
        <div className="text-text-muted mt-1">měst</div>
      </div>
    </section>
  )
}
