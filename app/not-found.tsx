import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-24 text-center">
      <h1 className="text-6xl font-bold text-neon-cyan mb-4">404</h1>
      <p className="text-xl text-text-muted mb-8">Stránka nenalezena</p>
      <Link href="/" className="inline-block px-6 py-3 bg-neon-cyan text-bg-primary font-semibold rounded-lg hover:brightness-110 transition no-underline">
        Zpět na hlavní stránku
      </Link>
    </div>
  )
}
