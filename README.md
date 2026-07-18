# Northstar Atlas

Northstar Atlas is a production-style internal team wiki / knowledge base built to be both usable software and a studyable codebase.

What it includes:
- Next.js App Router frontend with a modular monolith structure
- Prisma-backed persistence with a local SQLite dev database and PostgreSQL-friendly domain boundaries
- Demo actor switching so you can inspect permissions and workflow behavior without third-party auth setup
- Draft, review, publish, comment, search, and admin visibility flows
- Architecture, learning, and AI workflow docs that explain why the code is shaped this way

## Run locally

1. Install dependencies:

```bash
npm install
```

2. Initialize the local database:

```bash
npm run db:reset
```

3. Start the app:

```bash
npm run dev
```

4. Open `http://localhost:3000`

## Verification

```bash
npm run lint
npm run test
npm run build
```

## Important notes

- The app uses SQLite locally for fast setup, but the service and domain boundaries are designed so the persistence layer can be moved to PostgreSQL later.
- On this machine, Prisma's normal `migrate dev` workflow hit a schema engine issue, so local setup uses the checked-in SQL bootstrap in `prisma/init.sql`.
- The docs in `docs/architecture`, `docs/learning`, and `docs/ai-workflows` are meant to be read alongside the code.
