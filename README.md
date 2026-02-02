# Vikartimesystem

En digital plattform som effektiviserer prosessen med å finne og booke faglærte vikarer for norske grunnskoler.

## Funksjoner

### For Vikarer
- Registrering og profilering med fagkompetanse
- Kalender for tilgjengelighet
- Se og søke på ledige vikartimer
- Smart matching basert på fagkompetanse
- "Førstemann til mølla" booking
- Oversikt over bookede og fullførte oppdrag

### For Skoler
- Administrasjon av skoleprofil
- Opprette vikaroppdrag med fagkrav
- Se kvalifiserte kandidater
- Automatisk booking ved vikar-accept
- Oversikt over alle oppdrag
- Se vikarer som har jobbet ved skolen

## Teknisk Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Auth**: NextAuth.js
- **Icons**: Lucide React

## Forutsetninger

Før du setter i gang, sørg for at du har installert:

- Node.js 18+ og npm
- PostgreSQL 14+

## Installasjon

### 1. Installer Node.js

**macOS (via Homebrew):**
```bash
brew install node
```

**Alternativt:** Last ned fra [nodejs.org](https://nodejs.org/)

### 2. Installer PostgreSQL

**macOS (via Homebrew):**
```bash
brew install postgresql@14
brew services start postgresql@14
```

**Alternativt:** Last ned fra [postgresql.org](https://www.postgresql.org/download/)

### 3. Opprett database

```bash
# Koble til PostgreSQL
psql postgres

# Opprett database
CREATE DATABASE vikartimesystem;

# Opprett bruker (valgfritt)
CREATE USER vikaruser WITH PASSWORD 'dittsikkrepassord';
GRANT ALL PRIVILEGES ON DATABASE vikartimesystem TO vikaruser;

# Avslutt psql
\q
```

### 4. Installer prosjektavhengigheter

```bash
cd vikartimesystem
npm install
```

### 5. Konfigurer miljøvariabler

Kopier `.env.example` til `.env`:

```bash
cp .env.example .env
```

Rediger `.env` og sett dine verdier:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/vikartimesystem?schema=public"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generer-en-sikker-secret-her"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

For å generere `NEXTAUTH_SECRET`:
```bash
openssl rand -base64 32
```

### 6. Kjør database-migrering

```bash
npm run db:push
```

Dette vil opprette alle tabeller i databasen basert på Prisma-skjemaet.

### 7. Start utviklingsserver

```bash
npm run dev
```

Åpne [http://localhost:3000](http://localhost:3000) i nettleseren din.

## Bruk

### Registrering som Vikar

1. Gå til hjemmesiden
2. Klikk "Registrer deg" → "Jeg er vikar"
3. Fyll ut skjemaet med din informasjon
4. Logg inn med din e-post og passord
5. Gå til "Min profil" og legg til:
   - Fagkompetanse
   - Kontaktinformasjon
   - Preferanser for reiseavstand

### Registrering som Skole

1. Gå til hjemmesiden
2. Klikk "Registrer deg" → "Jeg representerer en skole"
3. Fyll ut skjemaet med skoleinformasjon
4. Logg inn med din e-post og passord
5. Opprett vikaroppdrag ved å klikke "Nytt oppdrag"

### Booking av Vikartime

1. Vikar logger inn og ser ledige oppdrag
2. Oppdrag som matcher vikarens fagkompetanse vises først
3. Klikk "Se og book" på et oppdrag
4. Les informasjonen og klikk "Book dette oppdraget"
5. Bekreft bookingen
6. Første vikar som bekrefter får oppdraget!

## Databaseskjema

Hovedmodeller:
- **User**: Brukerautentisering og grunnleggende info
- **VikarProfile**: Vikar-spesifikk informasjon
- **School**: Skoleinformasjon
- **Position**: Vikaroppdrag
- **Booking**: Kobling mellom vikar og oppdrag
- **Qualification**: Vikarens fagkompetanse
- **Availability**: Vikarens tilgjengelighetskalender

## Scripts

```bash
# Utviklingsserver
npm run dev

# Bygg for produksjon
npm run build

# Start produksjonsserver
npm start

# Database-operasjoner
npm run db:push      # Push schema til database
npm run db:studio    # Åpne Prisma Studio (GUI)
npm run db:generate  # Generer Prisma Client

# Linting
npm run lint
```

## Deployment

### Vercel (Anbefalt for Next.js)

1. Push koden til GitHub
2. Gå til [vercel.com](https://vercel.com)
3. Importer prosjektet fra GitHub
4. Legg til miljøvariabler (se `.env.example`)
5. Deploy!

### Database for produksjon

Anbefalt hosting for PostgreSQL:
- [Supabase](https://supabase.com) (gratis tier)
- [Neon](https://neon.tech) (gratis tier)
- [Railway](https://railway.app)

## Videre utvikling

### MVP er ferdig! Neste steg:

- [ ] Implementer faktisk kalenderfunksjonalitet for tilgjengelighet
- [ ] Push-notifikasjoner (Firebase Cloud Messaging)
- [ ] E-post-varsling ved nye oppdrag
- [ ] Faktisk BankID-integrasjon (erstatt mock)
- [ ] Fil-opplasting for dokumenter (politiattest)
- [ ] Vurderingssystem for vikarer
- [ ] Avansert søk og filtrering
- [ ] Integrasjon med Vigilo
- [ ] Geografisk søk basert på koordinater
- [ ] SMS-varsling
- [ ] Eksport til lønnssystemer
- [ ] Admin-panel for super-admin
- [ ] Analytics og rapporter

## Sikkerhet

- Passord hashet med bcrypt
- NextAuth.js for sikker autentisering
- Rollbasert tilgangskontroll (RBAC)
- CSRF-beskyttelse (innebygd i Next.js)
- Input-validering på både klient og server

## Lisens

Proprietary - Alle rettigheter forbeholdt

## Kontakt

For spørsmål eller support, kontakt prosjekteier.

---

**Utviklet med ❤️ for norske grunnskoler**
