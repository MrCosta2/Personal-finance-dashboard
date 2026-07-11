# Finance Dashboard

Personal finance dashboard: connect accounts, track spending, set budgets, and
see where your money goes. Built as a modern, production-shaped SaaS app.

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** + **shadcn/ui** (Radix)
- **Prisma 7** (driver adapters, no Rust engine) + **PostgreSQL**
- **Clerk** for authentication
- **Docker Compose** for the local database

## Prerequisites

- **Node.js 20+**
- **Docker Desktop** — runs the local Postgres database
  ([install](https://www.docker.com/products/docker-desktop/))
- A **Clerk** account for auth keys ([dashboard.clerk.com](https://dashboard.clerk.com))
- A **Plaid** account for sandbox keys ([dashboard.plaid.com](https://dashboard.plaid.com/developers/keys)) — optional, only to connect real accounts

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Then open `.env` and fill in your Clerk keys (from the Clerk dashboard → **API
keys**):

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

The Postgres and `DATABASE_URL` values already match the Docker setup — no need
to change them for local development.

To connect real (sandbox) accounts, also add your Plaid keys and an encryption
key:

```
PLAID_CLIENT_ID=...
PLAID_SECRET=...            # the Sandbox secret
APP_ENCRYPTION_KEY=...      # node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

In Plaid Link's sandbox, log in with `user_good` / `pass_good` to import a test
bank.

### 3. Start the database

```bash
docker compose up -d
```

This starts Postgres 17 in a container using the credentials from `.env`. Data
persists in a named volume across restarts.

### 4. Set up the database schema and seed data

```bash
npm run db:migrate    # creates tables from prisma/schema.prisma
npm run db:seed       # loads system categories + a demo user with ~6 months of data
```

`prisma generate` runs automatically on `npm install` (via `postinstall`), so
the typed client is always in sync.

The seed creates a **demo user** (`clerkId: demo_user`) with realistic accounts,
transactions, and budgets — used to build the dashboard against mock data before
Plaid is wired up. Re-running the seed is safe (it upserts).

### 5. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign up, and you'll land on
the dashboard at `/dashboard`.

## Available scripts

| Script                | What it does                                 |
| --------------------- | -------------------------------------------- |
| `npm run dev`         | Start the dev server                         |
| `npm run build`       | Production build                             |
| `npm run typecheck`   | Type-check without emitting (`tsc --noEmit`) |
| `npm run lint`        | Run ESLint                                    |
| `npm run test`        | Run unit tests (Vitest)                       |
| `npm run db:migrate`  | Create and apply a migration (dev)           |
| `npm run db:seed`     | Load system categories + demo data           |
| `npm run db:studio`   | Open Prisma Studio to browse data            |
| `npm run db:generate` | Regenerate the Prisma client                 |

## Database management

```bash
docker compose up -d      # start Postgres
docker compose down       # stop it (data is kept)
docker compose down -v    # stop and wipe all data
```

## Project structure

```
src/
├── app/
│   ├── (auth)/            # sign-in / sign-up pages (Clerk)
│   ├── dashboard/         # protected app (sidebar + pages)
│   ├── layout.tsx         # root layout (ClerkProvider)
│   └── page.tsx           # public landing page
├── components/
│   ├── ui/                # shadcn primitives
│   └── layout/            # sidebar and app chrome
├── lib/                   # shared helpers, navigation config
├── server/
│   └── db.ts              # Prisma client singleton
├── generated/prisma/      # generated Prisma client (git-ignored)
└── proxy.ts               # Clerk edge middleware (Next 16 naming)

prisma/schema.prisma       # database schema
docker-compose.yml         # local Postgres
```

## Architecture notes

- **Auth** is delegated to Clerk. `src/middleware.ts` protects `/dashboard(.*)`;
  a local `User` row (keyed by `clerkId`) mirrors the Clerk user so our tables
  can hold clean foreign keys.
- **Data access** goes through `src/server/db.ts` (a single Prisma client). Only
  the server layer imports Prisma — UI components never touch it directly.

## Deployment (Vercel + managed Postgres)

1. **Database** — create a serverless Postgres (e.g. [Neon](https://neon.tech)).
   Use its **pooled** connection string as `DATABASE_URL` (serverless functions
   open many short-lived connections; the pooler prevents exhausting them).

2. **Vercel** — import the GitHub repo and set the build command to:

   ```
   npm run build:deploy
   ```

   This runs `prisma migrate deploy` (apply migrations) and `prisma db seed`
   (system categories only — the demo user is skipped when `NODE_ENV=production`)
   before building.

3. **Environment variables** (Vercel → Settings → Environment Variables):

   ```
   DATABASE_URL=            # Neon pooled connection string
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
   CLERK_SECRET_KEY=
   PLAID_CLIENT_ID=
   PLAID_SECRET=
   PLAID_ENV=sandbox
   APP_ENCRYPTION_KEY=      # same 32-byte hex key format as local
   PLAID_WEBHOOK_URL=https://<your-domain>/api/webhooks/plaid
   ```

4. **After first deploy** — point Plaid's webhook (and, for real auth, Clerk's
   production instance) at your deployed domain.
