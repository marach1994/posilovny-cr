# Posilovny ČR - Dokumentace projektu

## Přehled

Webová databáze posiloven a fitness center v České republice. SEO-optimalizovaný Next.js web s daty z Google Places API.

- **URL:** https://www.fitguide.cz (produkční doména)
- **Vercel URL:** https://posilovny-cr.vercel.app (stále dostupná, viz SEO)
- **GitHub:** https://github.com/marach1994/posilovny-cr
- **Databáze:** Neon PostgreSQL
- **Hosting:** Vercel

## Statistiky

- **2 668 posiloven** v databázi (z 4 187 importovaných, viz Klasifikace)
- **72 měst** pokryto, **64 městských částí** s alespoň jednou posilovnou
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
│   ├── hledat/page.tsx           # Vyhledávání (noindex)
│   ├── sitemap.ts                # sitemap.xml (ISR 24h)
│   ├── robots.ts                 # robots.txt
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
│   ├── Reviews.tsx
│   ├── Breadcrumbs.tsx
│   ├── Hero.tsx
│   ├── Stats.tsx
│   └── RegionGrid.tsx
├── lib/                          # Utility knihovny
│   ├── prisma.ts                 # Prisma client
│   ├── google-places.ts          # Google Places API wrapper
│   ├── slugify.ts                # Slugifikace
│   ├── classify.ts               # Pravidla "je to posilovna?"
│   └── utils.ts                  # Pomocné funkce + SITE_URL
├── scripts/                      # CLI skripty
│   ├── seed-locations.ts         # Seed lokací
│   ├── import-gyms.ts            # Import posiloven
│   ├── refresh-gyms.ts           # Refresh dat
│   └── classify-gyms.ts          # Nastaví isGym podle lib/classify.ts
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
| reviews | Json? | Recenze (max 5) |
| types | String[] | Google types (gym, spa, store…) |
| isGym | Boolean | Prošlo klasifikací jako posilovna? Výpisy filtrují na `true` |
| classifyReason | String? | Důvod klasifikace (např. `nazev-fitness`, `osobni-trener`) |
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
# Veřejná URL webu (sitemap, robots, metadataBase)
NEXT_PUBLIC_SITE_URL="https://www.fitguide.cz"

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
npm run classify:gyms    # Náhled klasifikace (--apply zapíše)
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

## Klasifikace záznamů

Import z Google Places je hrubý — dotaz „{město} fitness" vrátí i obchodní centra,
supermarkety, masáže nebo jógová studia. Proto má `Gym` sloupec **`isGym`** a všechny
výpisy filtrují na `isGym: true`.

Pravidla jsou v `lib/classify.ts`, aplikuje je `scripts/classify-gyms.ts`.

### Co je uvnitř a co venku

| Zahrnuto | Vyloučeno |
|----------|-----------|
| Posilovny, fitness centra, fitka | Obchodní centra, supermarkety, Decathlon, Tesco |
| Crossfit, workout, kulturistika | Jóga, pilates, tanec |
| Sportovní haly, tělocvičny, sokolovny | Wellness a spa |
| Bojová umění (box, MMA, judo, dojo) | Osobní trenéři bez provozovny |
| Venkovní posilovny | Masáže, bazény, sauny, úřady, prodejny |

### Výsledek

```
Celkem 4 187  ->  posilovny 2 668  |  vyřazeno 1 519
```

Rozpad podle důvodu je ve výstupu skriptu (sloupec `classifyReason`).

### Pořadí pravidel

Záleží na něm. Testy na **osobní trenéry a prodejny běží před** pravidlem pro
„fitness v názvu" — jinak by „Fitness trenérka Karolína" nebo „Fitness Shop"
prošly, protože fitness v názvu mají. Naopak „fitness v názvu" běží **před**
testem na wellness, aby „Fitness Centrum Golem - Posilovna, Solárium" zůstalo.

### Změna pravidel

```bash
npm run classify:gyms            # náhled, nic nezapisuje
npm run classify:gyms -- --apply # zapíše isGym + přepočítá Location.gymCount
```

Nic se nemaže — vyřazené záznamy zůstávají v DB s `isGym = false`. Pravidlo jde
kdykoliv upravit a spustit znovu **bez importu z Google API**.

---

## SEO

### sitemap.xml

Generuje se dynamicky z databáze (`app/sitemap.ts`), revalidace 24 hodin.

| Obsah | Počet | Priorita |
|-------|-------|----------|
| Homepage | 1 | 1.0 |
| Kraje | 14 | 0.9 |
| Okresy + města | 144 | 0.8 |
| Městské části | 64 | 0.7 |
| Detaily posiloven | 2 668 | 0.6 |
| **Celkem** | **2 891** | |

Lokace s `gymCount = 0` se do sitemapy nezařazují (aktuálně 36 lokací) — byly by to
prázdné stránky bez obsahu.

`lastmod` u detailů posiloven vychází z `Gym.updatedAt`, u listingů z posledního
refreshe dat (max `updatedAt` napříč posilovnami).

### robots.txt

Generuje se z `app/robots.ts`. Povoluje vše kromě `/api/`, odkazuje na sitemapu.

Stránka `/hledat` **není** blokovaná v robots.txt, ale má `noindex, follow`
v meta tagu — crawler ji musí načíst, aby noindex viděl. Blokace v robots.txt
by ho k tomu nepustila a URL by se mohla objevit v indexu bez obsahu.

### Konfigurace URL

Absolutní URL v sitemapě, robots.txt a `metadataBase` se berou z `SITE_URL`
(`lib/utils.ts`) v tomto pořadí:

1. `NEXT_PUBLIC_SITE_URL` (env)
2. `VERCEL_PROJECT_PRODUCTION_URL` (automaticky na Vercelu = `www.fitguide.cz`)
3. fallback `https://www.fitguide.cz`

Na Vercelu není `NEXT_PUBLIC_SITE_URL` nastavená, takže se použije bod 2.

### Canonical URL a přesměrování z vercel.app

Produkční doména je **`www.fitguide.cz`**. `posilovny-cr.vercel.app` dříve
servírovala identický obsah, což byla pro Google duplicita. Řešeno dvěma vrstvami:

1. **308 redirect** v `next.config.js` — `posilovny-cr.vercel.app/:path*` →
   `https://www.fitguide.cz/:path*`. Match je na přesný host, takže preview
   deploye (`*-git-*.vercel.app`) fungují dál normálně.
2. **Canonical tag** na všech indexovatelných stránkách (`alternates.canonical`),
   absolutní URL se skládá z `metadataBase` = `SITE_URL`.

Stránka `/hledat` canonical nemá — má `noindex`.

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

1. **Places API** - Text Search + Place Details (jen import/refresh, ne za běhu webu)
2. **Maps JavaScript API** - Zobrazení map

**Fotky se nepoužívají.** Google Place Photo se účtuje za každé načtení obrázku
a URL fotky musí obsahovat API klíč, takže by se klíč servíroval návštěvníkům
v HTML. Sloupec `photos` byl proto zahozen a `getPhotoUrl()` odstraněn -
web je čistá databáze bez obrázků.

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
