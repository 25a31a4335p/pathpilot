# PathPilot Backend (`backend`)

Modular monolith backend built with **Node.js 24 LTS**, **TypeScript**, **Express 5**, **PostgreSQL**, **Prisma ORM 7**, **Zod**, **Argon2id**, **JWT (httpOnly cookies + refresh rotation & reuse detection)**, **Pino**, **Swagger/OpenAPI**, **Vitest**, and **Supertest**.

## Setup & Commands

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate deploy
npx tsx prisma/seed.ts
npm run dev
```

### Verification Commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

OpenAPI documentation is available at `http://localhost:8000/api/v1/docs` when running.
