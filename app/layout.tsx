import type { Metadata } from 'next'
import './globals.css'
import Link from 'next/link'
import { SearchBar } from '@/components/SearchBar'
import { SITE_URL } from '@/lib/utils'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Posilovny ČR - Najděte fitness centrum ve vašem městě',
  description: 'Databáze 2,500+ posiloven a fitness center v Česku. Vyhledejte podle města, prohlédněte si hodnocení a otevírací dobu.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs">
      <body className="min-h-screen bg-bg-primary text-text-primary">
        {process.env.NEXT_PUBLIC_GA_ID && (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`} />
            <script
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${process.env.NEXT_PUBLIC_GA_ID}');`,
              }}
            />
          </>
        )}
        <header className="border-b border-border bg-bg-secondary">
          <div className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between gap-4">
            <Link href="/" className="text-xl font-bold text-neon-cyan no-underline hover:no-underline">
              PosilovnyČR
            </Link>
            <div className="hidden sm:block flex-1 max-w-md">
              <SearchBar compact />
            </div>
          </div>
        </header>
        <main>{children}</main>
        <footer className="border-t border-border bg-bg-secondary mt-16">
          <div className="mx-auto max-w-7xl px-4 py-8 text-center text-text-muted text-sm">
            <p>&copy; {new Date().getFullYear()} PosilovnyČR. Data z Google Places API.</p>
            <p className="mt-1">Powered by Google</p>
          </div>
        </footer>
      </body>
    </html>
  )
}
