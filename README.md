# Posilovny ČR

Databáze posiloven a fitness center v České republice. Next.js 16, TypeScript, Tailwind CSS, Prisma + PostgreSQL.

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Environment variables** - zkopíruj `.env.example` do `.env` a vyplň hodnoty:
   ```bash
   cp .env.example .env
   ```

3. **Database** - nastav Neon PostgreSQL a spusť:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

4. **Seed locations**
   ```bash
   npm run seed:locations
   ```

5. **Import gyms** (vyžaduje Google Places API key)
   ```bash
   npm run import:gyms
   ```

6. **Dev server**
   ```bash
   npm run dev
   ```

## Deployment

- Hosting: Vercel
- Database: Neon PostgreSQL
- Nastav environment variables ve Vercel dashboardu
- Auto-deploy z main branch

## Scripts

- `npm run seed:locations` - Naplní tabulku locations
- `npm run import:gyms` - Importuje posilovny z Google Places API
- `npm run refresh:gyms` - Aktualizuje data posiloven
