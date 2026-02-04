# Posilovny ČR - Dokumentace projektu

## Přehled

Webová databáze posiloven a fitness center v České republice. SEO-optimalizovaný Next.js web s daty z Google Places API.

- **URL:** https://posilovny-cr.vercel.app (nebo vlastní doména)
- **GitHub:** https://github.com/marach1994/posilovny-cr
- **Databáze:** Neon PostgreSQL
- **Hosting:** Vercel

## Statistiky

- **4 187 posiloven** v databázi
- **72 měst** pokryto
- **14 krajů**, **77 okresů**, **95 městských částí**

---

## Tech Stack

| Technologie | Účel |
|-------------|------|
| Next.js 16 | Framework (App Router) |
| TypeScript | Typový systém |
| Tailwind CSS | Styling |
| Prisma | ORM |
| Neon PostgreSQL | Databáze |
| Vercel | Hosting + Cron |
| Google Places API | Zdroj dat |

---

## Struktura projektu

```
posilovny-cr/
├── app/                          # Next.js App Router
│   ├── page.tsx                  # Homepage
│   ├── [locationSlug]/page.tsx   # Listing (kraje, okresy, města, části)
│   ├── posilovna/[slug]/page.tsx # Detail posilovny
│   ├── hledat/page.tsx           # Vyhledávání
│   └── api/
│       ├── search/route.ts       # Search API
│       └── cron/refresh-gyms/    # Měsíční refresh
├── components/                   # React komponenty
│   ├── SearchBar.tsx
│   ├── GymCard.tsx
│   ├── GymList.tsx
│   ├── Map.tsx
│   ├── Rating.tsx
│   ├── OpeningHours.tsx
│   ├── PhotoGallery.tsx
│   ├── Reviews.tsx
│   ├── Breadcrumbs.tsx
│   ├── Hero.tsx
│   ├── Stats.tsx
│   └── RegionGrid.tsx
├── lib/                          # Utility knihovny
│   ├── prisma.ts                 # Prisma client
│   ├── google-places.ts          # Google Places API wrapper
│   ├── slugify.ts                # Slugifikace
│   └── utils.ts                  # Pomocné funkce
├── scripts/                      # CLI skripty
│   ├── seed-locations.ts         # Seed lokací
│   ├── import-gyms.ts            # Import posiloven
│   └── refresh-gyms.ts           # Refresh dat
├── prisma/
│   └── schema.prisma             # Databázové schema
├── data/
│   └── locations.json            # Seznam všech lokací ČR
└── vercel.json                   # Cron konfigurace
```

---

## Databázové schema

### Tabulka `Gym`

| Sloupec | Typ | Popis |
|---------|-----|-------|
| id | String | Primární klíč (CUID) |
| googlePlaceId | String | Unikátní Google Place ID |
| name | String | Název posilovny |
| slug | String | URL slug (unikátní) |
| address | String | Celá adresa |
| city | String | Město |
| citySlug | String | Slug města |
| district | String? | Městská část |
| districtSlug | String? | Slug městské části |
| county | String | Okres |
| countySlug | String | Slug okresu |
| region | String | Kraj |
| regionSlug | String | Slug kraje |
| latitude | Float | Zeměpisná šířka |
| longitude | Float | Zeměpisná délka |
| phone | String? | Telefon |
| website | String? | Web |
| googleRating | Float? | Hodnocení (1-5) |
| googleReviewCount | Int? | Počet recenzí |
| openingHours | Json? | Otevírací doba |
| photos | Json? | URL fotek (max 3) |
| reviews | Json? | Recenze (max 5) |
| types | String[] | Typy (gym, fitness_center) |
| lastSynced | DateTime | Poslední synchronizace |
| createdAt | DateTime | Vytvořeno |
| updatedAt | DateTime | Upraveno |

### Tabulka `Location`

| Sloupec | Typ | Popis |
|---------|-----|-------|
| id | String | Primární klíč |
| name | String | Název lokace |
| slug | String | URL slug |
| type | String | Typ: region, county, city, district |
| parentSlug | String? | Rodičovská lokace |
| gymCount | Int | Počet posiloven |

---

## URL struktura

| Typ stránky | URL formát | Příklad |
|-------------|------------|---------|
| Homepage | `/` | `/` |
| Kraj | `/posilovny-{slug}` | `/posilovny-jihomoravsky-kraj` |
| Okres | `/posilovny-okres-{slug}` | `/posilovny-okres-blansko` |
| Město | `/posilovny-{slug}` | `/posilovny-brno` |
| Městská část | `/posilovny-{slug}` | `/posilovny-brno-stred` |
| Detail | `/posilovna/{slug}` | `/posilovna/fitko-brno` |
| Hledání | `/hledat?q={query}` | `/hledat?q=fitness` |

---

## Environment Variables

```env
# Databáze (Neon PostgreSQL)
DATABASE_URL="postgresql://..."

# Google Places API (server-side)
GOOGLE_PLACES_API_KEY="AIza..."

# Google Maps (client-side)
NEXT_PUBLIC_GOOGLE_MAPS_KEY="AIza..."

# Google Analytics (volitelné)
NEXT_PUBLIC_GA_ID="G-XXXXXXXXXX"

# Cron autentizace
CRON_SECRET="random-secret"
```

---

## NPM skripty

```bash
# Vývoj
npm run dev              # Spustí dev server (localhost:3000)
npm run dev -- -p 3001   # Na jiném portu

# Build
npm run build            # Produkční build
npm run start            # Spustí produkční server

# Databáze
npm run seed:locations   # Naplní tabulku lokací
npm run import:gyms      # Importuje posilovny z Google API
npm run refresh:gyms     # Aktualizuje data posiloven
```

---

## Cron Job

- **Frekvence:** 1x měsíčně (1. den v měsíci, 2:00 UTC)
- **Endpoint:** `/api/cron/refresh-gyms`
- **Autentizace:** Bearer token (CRON_SECRET)
- **Funkce:** Aktualizuje rating, recenze, fotky, otevírací dobu

Konfigurace v `vercel.json`:
```json
{
  "crons": [{
    "path": "/api/cron/refresh-gyms",
    "schedule": "0 2 1 * *"
  }]
}
```

---

## Rendering strategie

| Stránka | Strategie | Revalidace |
|---------|-----------|------------|
| Homepage | SSG | - |
| Listing (kraje, města) | ISR | 24 hodin |
| Detail posilovny | ISR | 7 dní |
| Vyhledávání | SSR | - |

---

## Design systém

### Barvy

```css
Background:     #0a0a0a (primary), #1a1a1a (secondary)
Cards:          #1f1f1f
Border:         #2a2a2a
Text:           #ffffff (primary), #e5e5e5 (secondary), #a3a3a3 (muted)
Neon Cyan:      #00D9FF
Neon Green:     #39FF14
Neon Purple:    #B026FF
```

### Fonty

System fonts (-apple-system, BlinkMacSystemFont, Segoe UI, Roboto)

---

## Google Places API

### Použitá API

1. **Places API** - Text Search + Place Details
2. **Maps JavaScript API** - Zobrazení map

### Náklady (odhad)

- $200 měsíčního free creditu
- Import ~4000 gymů: ~$80
- Měsíční refresh: ~$50
- **Celkem: vejde se do free tier**

### Rate limiting

- 100 requests/sekundu
- Exponential backoff při chybách
- 3 pokusy na request

---

## Údržba

### Manuální refresh dat

```bash
npm run refresh:gyms
```

### Přidání nového města

1. Přidej město do `data/locations.json`
2. Spusť `npm run seed:locations`
3. Spusť `npm run import:gyms`

### Logy

- Import chyby: `logs/import-errors.log`
- Refresh chyby: `logs/refresh-errors.log`

---

## Kontakty a odkazy

- **GitHub:** https://github.com/marach1994/posilovny-cr
- **Vercel Dashboard:** https://vercel.com/dashboard
- **Neon Dashboard:** https://console.neon.tech
- **Google Cloud Console:** https://console.cloud.google.com

---

## Licence

Privátní projekt. Data z Google Places API podléhají Google Terms of Service.
