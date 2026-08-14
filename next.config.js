/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'maps.googleapis.com',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
    ],
  },
  async redirects() {
    return [
      {
        // Produkční doména je www.fitguide.cz. Vercel URL servírovala stejný
        // obsah, což je pro Google duplicita - trvale ji přesměrujeme.
        // Match je na přesný host, takže preview deploye (*-git-*.vercel.app)
        // zůstávají funkční.
        source: '/:path*',
        has: [{ type: 'host', value: 'posilovny-cr.vercel.app' }],
        destination: 'https://www.fitguide.cz/:path*',
        permanent: true,
      },
    ]
  },
}

module.exports = nextConfig
