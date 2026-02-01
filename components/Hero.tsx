import { SearchBar } from './SearchBar'

export function Hero() {
  return (
    <section className="py-16 sm:py-24 text-center">
      <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4">
        Najděte svou{' '}
        <span className="text-neon-cyan">posilovnu</span>{' '}
        v ČR
      </h1>
      <p className="text-text-muted text-lg sm:text-xl mb-8 max-w-2xl mx-auto">
        Kompletní databáze posiloven a fitness center v České republice
      </p>
      <div className="max-w-xl mx-auto">
        <SearchBar />
      </div>
    </section>
  )
}
