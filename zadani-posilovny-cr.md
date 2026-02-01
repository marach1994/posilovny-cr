# 📋 ZADÁNÍ PRO CLAUDE CODE: Databáze Posiloven ČR

## 🎯 PROJEKT OVERVIEW

Web databáze všech posiloven v České republice s důrazem na SEO a jednoduchost. Data z Google Places API, žádný user-generated obsah v MVP.

---

## 🛠️ TECH STACK

```
Framework: Next.js 14+ (App Router)
Language: TypeScript
Styling: Tailwind CSS
Database: Neon PostgreSQL
ORM: Prisma
Hosting: Vercel
Data Source: Google Places API
Analytics: Google Analytics 4
```

---

## 📁 URL STRUKTURA

```
Homepage: /
Search Results: /hledat?q={query}

Kraj (14): /posilovny-jihomoravsky-kraj
Okres (77): /posilovny-okres-blansko
Město (~91): /posilovny-brno
Městská část (top 5 měst, ~95): /posilovny-brno-stred
  - Praha, Brno, Ostrava, Plzeň, Liberec

Detail posilovny: /posilovna/fitko-na-rohu-ostrava

Celkem: ~277 SEO stránek + ~2,000-5,000 detailů posiloven
```

---

## 🗄️ DATABÁZE SCHEMA

### Tabulka: `gyms`

```prisma
model Gym {
  id              String   @id @default(cuid())
  googlePlaceId   String   @unique
  name            String
  slug            String   @unique
  address         String
  city            String
  citySlug        String
  district        String?
  districtSlug    String?
  county          String
  countySlug      String
  region          String
  regionSlug      String
  latitude        Float
  longitude       Float
  phone           String?
  website         String?
  googleRating    Float?
  googleReviewCount Int?
  openingHours    Json?
  photos          Json?     // Array of photo URLs (max 3)
  reviews         Json?     // Array of 5 most relevant reviews
  types           String[]  // ["gym", "fitness_center"]
  lastSynced      DateTime  @default(now())
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
  
  @@index([citySlug])
  @@index([regionSlug])
  @@index([countySlug])
  @@index([districtSlug])
}
```

### Tabulka: `locations`

```prisma
model Location {
  id          String @id @default(cuid())
  name        String
  slug        String @unique
  type        String // "region", "county", "city", "district"
  parentSlug  String?
  gymCount    Int    @default(0)
  
  @@index([type])
  @@index([parentSlug])
}
```

---

## 🎨 DESIGN SYSTEM

### Barevné schema

```
Background: Dark (#0a0a0a, #1a1a1a)
Neon Accents: Cyan (#00D9FF), Neon Green (#39FF14), Purple (#B026FF)
Text: White/Gray (#ffffff, #e5e5e5, #a3a3a3)
Cards: Dark gray (#1f1f1f) with subtle border
```

### Typography

- System fonts (fastest load)
- Clear hierarchy
- Generous whitespace

### Design Principles

- Moderní fitness aesthetic
- Čistý, minimalistický
- Mobile-first responsive
- Tmavé pozadí s neonovými akcenty

---

## 📄 STRÁNKY & FEATURES

### 1. HOMEPAGE (`/`)

#### Komponenty

1. **Hero sekce**
   - H1 headline (např. "Najděte svou posilovnu v ČR")
   - Search bar (→ `/hledat?q=`)
   - CTA design s neonovým akcentem

2. **Statistiky**
   - Počet posiloven v databázi
   - Počet měst
   - Vizuálně výrazné (velké čísla)

3. **Seznam krajů**
   - Všech 14 krajů ČR
   - Grid layout (3-4 sloupce desktop, 1-2 mobile)
   - Každý kraj jako card s počtem posiloven

4. **Top města**
   - Praha, Brno, Ostrava, Plzeň, Liberec
   - Zvýrazněné větší cards
   - S fotkami nebo ikonami

5. **SEO text**
   - 2-3 odstavce o posilovnách v ČR
   - Keywords: posilovny, fitness, cvičení
   - Na konci stránky

#### Meta Tags

```html
<title>Posilovny ČR - Najděte fitness centrum ve vašem městě</title>
<meta name="description" content="Databáze 2,500+ posiloven a fitness center v Česku. Vyhledejte podle města, prohlédněte si hodnocení a otevírací dobu." />
```

#### Rendering

- SSG (Static Site Generation)

---

### 2. LISTING STRÁNKY

Typy: `/posilovny-brno`, `/posilovny-jihomoravsky-kraj`, `/posilovny-okres-blansko`, `/posilovny-brno-stred`

#### Zobrazení pro každou posilovnu v listu

- **Fotka** (thumbnail, první z Google Photos)
- **Název** + Google Rating (hvězdičky + počet recenzí)
- **Adresa** (celá adresa)
- **Telefon** (klikací tel: link) + **Web** (klikací https link)
- **Otevírací hodiny** (celý týden, expandable/collapsible)
- **Link na detail** ("Zobrazit detail" button)

#### Další prvky na stránce

- **H1** s názvem lokace (např. "Posilovny v Brně")
- **Breadcrumbs** navigace (Domů > Jihomoravský kraj > Brno)
- **Google Map** se všemi posilovnami v lokaci (markers)
- **Počet posiloven** ("Nalezeno 127 posiloven")
- **Pokud 0 výsledků:**
  - "Žádné posilovny nenalezeny v {město}"
  - Návrhy okolních měst (3-5 nejbližších)

#### Rendering

- ISR (Incremental Static Regeneration)
- Revalidate: každých 24 hodin

#### Meta Tags (dynamické)

```html
<title>Posilovny {Město} - {count} fitness center a posiloven | PosilovnyČR</title>
<meta name="description" content="Kompletní seznam posiloven v {Město}. Najděte fitness centra s hodnocením, otevírací dobou a kontakty. ✓ Aktuální informace ✓ Mapy" />
```

---

### 3. DETAIL POSILOVNY (`/posilovna/fitko-na-rohu-ostrava`)

#### Komponenty

1. **Header**
   - H1: Název posilovny
   - Google Rating (velké, hvězdičky + "(234 hodnocení)")
   - Adresa

2. **Galerie fotek**
   - Max 3 fotky z Google Photos
   - Grid layout nebo carousel
   - Lightbox při kliku

3. **Kontaktní informace**
   - Adresa (s ikonou)
   - Telefon (klikací, ikona)
   - Web (klikací button, ikona)
   - Otevírací hodiny (tabulka, celý týden)

4. **Google Map**
   - Single location (centred na posilovnu)
   - Marker s názvem

5. **Google recenze**
   - 5 nejrelevantnějších recenzí
   - Pro každou: jméno, rating (hvězdičky), text, datum
   - Card layout

6. **Související posilovny**
   - 3-5 dalších posiloven v okolí
   - Mini cards s názvem, ratingem, adresou
   - Link na detail

7. **Breadcrumbs**
   - Domů > Posilovny {Město} > {Název posilovny}

#### Pravidla pro chybějící data

- **Pokud chybí telefon** → nezobrazuj sekci telefon
- **Pokud chybí web** → nezobrazuj tlačítko web
- **Pokud chybí fotky** → nezobrazuj galerii
- **Pokud chybí recenze** → nezobrazuj sekci recenze

**NIKDY nezobrazuj "Neuvedeno" nebo prázdná pole!**

#### Rendering

- ISR (Incremental Static Regeneration)
- Revalidate: každých 7 dní

#### Meta Tags (dynamické)

```html
<title>{Název} - Hodnocení {rating}★ | Otevírací doba | PosilovnyČR</title>
<meta name="description" content="{Název} - Fitness centrum na {adresa}. Otevírací doba, kontakt, fotky a recenze. ⭐ {rating} ({reviewCount} hodnocení)" />
```

#### Schema.org Markup (LocalBusiness)

```json
{
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "{name}",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "{street}",
    "addressLocality": "{city}",
    "postalCode": "{zip}",
    "addressCountry": "CZ"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": {lat},
    "longitude": {lng}
  },
  "telephone": "{phone}",
  "url": "{website}",
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": {rating},
    "reviewCount": {reviewCount}
  },
  "openingHoursSpecification": [
    {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": "Monday",
      "opens": "06:00",
      "closes": "22:00"
    }
    // ... další dny
  ]
}
```

---

### 4. SEARCH RESULTS (`/hledat?q={query}`)

#### Funkce

- Fulltext search v:
  - Názvech posiloven
  - Názvech měst
  - Názvech krajů
  - Názvech okresů

#### Zobrazení výsledků

**Rozdělené do sekcí:**

1. **Města** 
   - Seznam měst která matchují query
   - Card s názvem + počet posiloven + link

2. **Posilovny**
   - Seznam posiloven které matchují query
   - Stejný layout jako na listing stránkách
   - Zobrazit město/adresu pro kontext

#### Edge cases

- **Pokud 0 výsledků:**
  - "Nenalezeno nic pro '{query}'"
  - Návrhy: "Zkuste hledat 'Praha', 'fitness', 'posilovna'..."

#### Rendering

- SSR (Server Side Rendering)
- Dynamické, generuje se při každém requestu

---

## 🔄 DATA IMPORT & SYNC

### Initial Import Script

**Soubor:** `/scripts/import-gyms.ts`

#### Proces

1. **Načti lokace**
   - Read `/data/locations.json`
   - Seznam všech měst (krajská + okresní + top 5 s částmi)

2. **Pro každé město:**
   
   a) **Google Places Text Search**
   - Query 1: `"{city} gym"` + type: `gym`
   - Query 2: `"{city} fitness center"` + type: `fitness_center`
   
   b) **Pro každý výsledek:**
   - Google Place Details API (by place_id)
   - Extrahuj fields:
     - `name`
     - `formatted_address`
     - `formatted_phone_number`
     - `website`
     - `rating`
     - `user_ratings_total`
     - `reviews` (5 most relevant)
     - `photos` (max 3)
     - `opening_hours`
     - `geometry` (lat/lng)
   
   c) **Vytvoř slug**
   - Format: `slugify(name + "-" + city)`
   - Handle duplicates: `-2`, `-3` suffix
   - Example: `fitko-na-rohu-ostrava`
   
   d) **Ulož do DB**
   - Table: `gyms`
   - Check duplicates by `googlePlaceId`
   - Skip if exists

3. **Update locations table**
   - Count gyms per location
   - Update `gymCount` field

#### Google Places API specifika

**Text Search Request:**
```javascript
{
  query: "{city} gym",
  type: "gym", // or "fitness_center"
  language: "cs",
  region: "cz"
}
```

**Place Details Request:**
```javascript
{
  place_id: "ChIJ...",
  fields: [
    "name",
    "formatted_address",
    "formatted_phone_number",
    "website",
    "rating",
    "user_ratings_total",
    "reviews",
    "photos",
    "opening_hours",
    "geometry"
  ],
  language: "cs"
}
```

**Photos:**
- Max 3 photos per gym
- Use photo reference to construct URL
- Store URLs in JSON array

**Reviews:**
- Get 5 most_relevant reviews
- Store as JSON array with: author_name, rating, text, time

#### Error Handling

- **API failure:** Retry 3x with exponential backoff
- **Log errors:** Append to `/logs/import-errors.log`
  - Format: `[timestamp] [city] [error_message]`
- **Duplicates:** Skip (check `googlePlaceId` unique constraint)
- **Rate limiting:** Respect Google API limits (100 req/sec)

#### Expected Output

- Console log: "Imported X gyms from {city}"
- Final summary: "Total imported: X gyms across Y cities"
- Error log if failures

---

### Auto Refresh (Cron Job)

**Soubor:** `/scripts/refresh-gyms.ts`

#### Frekvence

**Každých 7 dní** (compliance s Google Terms - max 30 dní cache)

#### Proces

1. **Načti gyms k refreshi**
   - Query: `WHERE lastSynced < (NOW() - 7 days)`
   - Order by: `lastSynced ASC` (nejstarší první)

2. **Pro každý gym:**
   
   a) **Google Place Details API**
   - By `googlePlaceId`
   - Same fields as import
   
   b) **Update DB**
   - Fields: `rating`, `user_ratings_total`, `reviews`, `photos`, `opening_hours`, `phone`, `website`
   - Set `lastSynced = NOW()`
   - Set `updatedAt = NOW()`

3. **Log progress**
   - Console: "Refreshed X/Y gyms"
   - Errors: `/logs/refresh-errors.log`

#### Vercel Cron Setup

**File:** `vercel.json`

```json
{
  "crons": [
    {
      "path": "/api/cron/refresh-gyms",
      "schedule": "0 2 * * 0"
    }
  ]
}
```

Schedule: Every Sunday at 2 AM UTC

**API Route:** `/app/api/cron/refresh-gyms/route.ts`

```typescript
export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  // Run refresh script
  await refreshGyms();
  
  return Response.json({ success: true });
}
```

---

## 🗂️ DATA PREPARATION

### Soubor: `/data/locations.json`

Ručně připravený seznam všech lokací v ČR.

#### Struktura

```json
{
  "regions": [
    {
      "name": "Jihomoravský kraj",
      "slug": "jihomoravsky-kraj"
    },
    {
      "name": "Hlavní město Praha",
      "slug": "hlavni-mesto-praha"
    }
    // ... celkem 14 krajů
  ],
  "counties": [
    {
      "name": "Blansko",
      "slug": "okres-blansko",
      "region": "jihomoravsky-kraj"
    },
    {
      "name": "Brno-město",
      "slug": "okres-brno-mesto",
      "region": "jihomoravsky-kraj"
    }
    // ... celkem 77 okresů
  ],
  "cities": [
    {
      "name": "Brno",
      "slug": "brno",
      "county": "okres-brno-mesto",
      "region": "jihomoravsky-kraj",
      "isRegionalCapital": true
    },
    {
      "name": "Praha",
      "slug": "praha",
      "county": "okres-praha",
      "region": "hlavni-mesto-praha",
      "isRegionalCapital": true
    }
    // ... celkem ~91 měst (krajská + okresní)
  ],
  "districts": [
    {
      "name": "Brno-střed",
      "slug": "brno-stred",
      "city": "brno"
    },
    {
      "name": "Brno-sever",
      "slug": "brno-sever",
      "city": "brno"
    },
    {
      "name": "Praha 1",
      "slug": "praha-1",
      "city": "praha"
    }
    // ... celkem ~95 částí (jen pro top 5 měst)
  ]
}
```

#### Top 5 měst s částmi

1. **Praha** - 22 městských částí
2. **Brno** - 29 městských částí
3. **Ostrava** - 23 městských částí
4. **Plzeň** - 10 městských částí
5. **Liberec** - 11 městských částí

**Celkem:** ~95 městských částí

#### Seed do DB

Pri prvním spuštění:
- Parse `locations.json`
- Insert všechny lokace do `locations` table
- Použít při importu gym dat

---

## 🚀 DEPLOYMENT

### Hosting

- **Frontend + Backend:** Vercel
- **Database:** Neon PostgreSQL

### Environment Variables

```env
# Database
DATABASE_URL="postgresql://user:pass@host/db?sslmode=require"

# Google Places API
GOOGLE_PLACES_API_KEY="AIza..."

# Analytics
NEXT_PUBLIC_GA_ID="G-XXXXXXXXXX"

# Cron Security
CRON_SECRET="random-secret-string"
```

### Build Process

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Database setup**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

3. **Seed locations**
   ```bash
   npm run seed:locations
   ```

4. **Import gyms** (one-time)
   ```bash
   npm run import:gyms
   ```

5. **Build Next.js**
   ```bash
   npm run build
   ```

6. **Deploy to Vercel**
   - Connect GitHub repo
   - Set environment variables
   - Auto-deploy on push to main

### Static Generation Strategy

- **Homepage:** SSG (static)
- **Listing pages:** ISR (revalidate 24h)
- **Gym details:** ISR (revalidate 7 days)
- **Search:** SSR (dynamic)

---

## ✅ ACCEPTANCE CRITERIA

MVP je hotový když:

### Data & Import
- [x] Google Places API integrace funguje
- [x] Import script stáhne všechny gyms z krajských + okresních měst
- [x] Auto-refresh každých 7 dní přes Vercel Cron
- [x] Error logging do files

### Pages
- [x] Homepage s hero, stats, kraji, top městy, SEO textem
- [x] 14 krajských stránek
- [x] 77 okresních stránek
- [x] ~91 městských stránek
- [x] ~95 stránek městských částí (top 5 měst)
- [x] Detail každé posilovny s všemi daty

### Features
- [x] Search bar na homepage → search results page
- [x] Search results s městy + posilovnami
- [x] Google Maps integrace (listing + detail)
- [x] Galerie fotek (max 3)
- [x] Google recenze (5 nejrelevantnějších)
- [x] Související posilovny na detailu
- [x] Breadcrumbs navigace všude

### SEO & Performance
- [x] Dynamické meta tagy (title, description)
- [x] Schema.org LocalBusiness markup
- [x] ISR pro listing stránky (24h revalidate)
- [x] ISR pro detail stránky (7 dní revalidate)
- [x] Google Analytics 4 tracking

### Design & UX
- [x] Tmavý design s neonovými akcenty
- [x] Mobile-first responsive
- [x] Čistý, moderní fitness look
- [x] Skrývání chybějících dat (ne "Neuvedeno")
- [x] Error states (prázdné výsledky, 404)

### Technical
- [x] TypeScript bez errors
- [x] Prisma schema + migrations
- [x] Environment variables setup
- [x] README s setup instrukcemi
- [x] Deployed na Vercel + Neon DB

---

## 📦 DELIVERABLES

Claude Code vytvoří komplетní Next.js projekt s těmito součástmi:

### 1. Project Structure

```
/
├── app/
│   ├── page.tsx                           # Homepage
│   ├── hledat/
│   │   └── page.tsx                       # Search results
│   ├── posilovny-[region]/
│   │   └── page.tsx                       # Region listing
│   ├── posilovny-okres-[county]/
│   │   └── page.tsx                       # County listing
│   ├── posilovny-[city]/
│   │   └── page.tsx                       # City listing
│   ├── posilovny-[city]-[district]/
│   │   └── page.tsx                       # District listing
│   ├── posilovna/
│   │   └── [slug]/
│   │       └── page.tsx                   # Gym detail
│   ├── api/
│   │   ├── cron/
│   │   │   └── refresh-gyms/
│   │   │       └── route.ts               # Cron endpoint
│   │   └── search/
│   │       └── route.ts                   # Search API
│   ├── layout.tsx                         # Root layout
│   └── globals.css                        # Global styles
├── components/
│   ├── GymCard.tsx                        # Gym card component
│   ├── GymList.tsx                        # List of gyms
│   ├── Map.tsx                            # Google Map component
│   ├── SearchBar.tsx                      # Search input
│   ├── Breadcrumbs.tsx                    # Navigation breadcrumbs
│   ├── Hero.tsx                           # Homepage hero
│   ├── Stats.tsx                          # Statistics display
│   ├── RegionGrid.tsx                     # Grid of regions
│   ├── Rating.tsx                         # Star rating display
│   ├── OpeningHours.tsx                   # Opening hours table
│   ├── PhotoGallery.tsx                   # Photo gallery
│   └── Reviews.tsx                        # Google reviews list
├── lib/
│   ├── prisma.ts                          # Prisma client
│   ├── google-places.ts                   # Google Places API wrapper
│   ├── utils.ts                           # Utility functions
│   └── slugify.ts                         # Slug generation
├── scripts/
│   ├── seed-locations.ts                  # Seed locations table
│   ├── import-gyms.ts                     # Initial import
│   └── refresh-gyms.ts                    # Refresh script
├── data/
│   └── locations.json                     # All Czech locations
├── prisma/
│   └── schema.prisma                      # Database schema
├── public/
│   └── ...                                # Static assets
├── logs/
│   ├── import-errors.log                  # Import errors
│   └── refresh-errors.log                 # Refresh errors
├── .env.example                           # Environment template
├── .gitignore
├── next.config.js
├── tailwind.config.js                     # Tailwind with dark theme
├── tsconfig.json
├── package.json
├── vercel.json                            # Cron configuration
└── README.md                              # Setup instructions
```

### 2. Prisma Schema

Kompletní databázové schema s indexy a relations.

### 3. Import & Refresh Scripts

- `npm run seed:locations` - Naplní locations table
- `npm run import:gyms` - Importuje všechny posilovny
- `npm run refresh:gyms` - Manuální refresh (také cron)

### 4. Components

Reusable React komponenty pro všechny UI prvky.

### 5. Tailwind Config

Dark theme s neonovými barvami:
- Cyan (#00D9FF)
- Neon Green (#39FF14)
- Purple (#B026FF)

### 6. Google Analytics

GA4 tracking code v root layout.

### 7. README.md

Setup instructions:
1. Clone repo
2. Install dependencies
3. Setup environment variables
4. Database setup (Prisma)
5. Seed locations
6. Import gyms
7. Run dev server
8. Deploy to Vercel

### 8. Environment Template

`.env.example` s všemi potřebnými keys.

---

## 🎯 FUTURE ENHANCEMENTS (ne v MVP)

### Phase 2
- User-generated content (formulář pro přidání posilovny)
- Filtrace (otevřeno teď, hodnocení 4+, má web...)
- Sorting (podle hodnocení, abecedy, vzdálenosti)
- Admin panel (view/edit/delete gyms)

### Phase 3
- Blog s návody na cvičení (MDX)
- Affiliate produkty (fitness vybavení)
- Vlastní recenze systém
- User accounts & favorites

### Phase 4
- Mobile app (React Native)
- API pro třetí strany
- Premium listings pro posilovny
- Advanced analytics

---

## 📝 DŮLEŽITÉ POZNÁMKY

### Google Places API

**Attribution:**
- Vždy zobrazuj "Powered by Google" u map a dat
- Respect Terms of Service
- Zobrazuj Google Maps (ne jiné map providery)

**Rate Limiting:**
- 100 requests/second limit
- Use exponential backoff při errors
- Monitor usage v Google Cloud Console

**Costs:**
- $200 free credit měsíčně = ~28,500 Place Details
- Initial import: ~2,000-5,000 gyms = ZDARMA
- Monthly refresh: ~2,000-5,000 gyms = ZDARMA
- **Estimated monthly cost: $0**

### Data Caching

**Google ToS requirement:**
- Data nesmí být cachovaná déle než 30 dní
- Proto refresh každých 7 dní (bezpečná rezerva)

### Slug Generation

**Rules:**
- Format: `{name}-{city}` (lowercase, no diacritics)
- Example: "Fitko na rohu" + "Ostrava" → `fitko-na-rohu-ostrava`
- Handle duplicates: append `-2`, `-3`, etc.
- Max length: 200 characters

**Slugify function:**
```typescript
function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/[^a-z0-9]+/g, '-')     // Replace non-alphanumeric
    .replace(/^-+|-+$/g, '');        // Trim dashes
}
```

### Error Handling Strategies

**Import errors:**
- Log to file with timestamp
- Continue with next city
- Final summary report

**Missing data:**
- Never show "Neuvedeno"
- Hide entire section if data missing
- Use optional chaining in components

**Empty results:**
- User-friendly message
- Suggestions for nearby locations
- No dead-end pages

### Legal Compliance

**Scraping Firmy.cz:**
- ❌ NEPOUŽÍVAT v produkci
- Porušuje Terms of Service
- Riziko právních problémů

**Google Places API:**
- ✅ Povoleno pro komerční použití
- Musí být zobrazena Google attribution
- Data jsou aktuální a legální

### SEO Best Practices

**URL structure:**
- Clean, readable slugs
- Hierarchical (region > county > city)
- No query parameters for main pages

**Meta tags:**
- Unique title pro každou stránku
- Descriptive, keyword-rich descriptions
- Max 60 chars title, 160 chars description

**Schema.org:**
- LocalBusiness type pro gyms
- Proper structured data
- Test v Google Rich Results Tool

**Performance:**
- ISR pro fast loading
- Image optimization (Next.js Image)
- Lazy loading components

---

## 🆘 TROUBLESHOOTING

### Common Issues

**Google API errors:**
- Check API key validity
- Verify billing enabled
- Check daily quota limits

**Database connection:**
- Verify DATABASE_URL
- Check Neon connection limits
- Prisma client regeneration

**Build failures:**
- TypeScript errors → fix types
- Missing env vars → check .env
- Prisma schema → run migrations

**ISR not working:**
- Check revalidate values
- Clear Vercel cache
- Redeploy

---

## ✨ CONCLUSION

Toto je kompletní zadání pro vytvoření MVP databáze posiloven v ČR. Projekt je navržen tak, aby byl:

- ✅ **SEO-optimalizovaný** (277 stránek měst + tisíce detailů)
- ✅ **Škálovatelný** (snadné přidání nových features)
- ✅ **Udržovatelný** (automatický refresh dat)
- ✅ **Rychlý** (ISR, optimalizované komponenty)
- ✅ **Moderní** (Next.js 14, TypeScript, Tailwind)
- ✅ **Legální** (Google Places API compliance)

**Estimated development time:** 3-5 dní pro zkušeného developera

**Good luck! 🚀**
