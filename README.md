This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Local Postgres (Docker)

This project includes a Docker Compose setup for local PostgreSQL with persistent storage via a named volume.

Start Postgres:

```bash
npm run db:up
```

Stop Postgres:

```bash
npm run db:down
```

Direct Docker commands:

```bash
docker compose up -d
docker compose down
```

## Prisma Setup

Prisma setup for local PostgreSQL:

```bash
npm run db:up
npm run prisma:generate
npm run prisma:migrate:dev -- --name init
```

For applying checked-in migrations (no new migration creation):

```bash
npm run prisma:migrate:deploy
```

Check migration status:

```bash
npm run prisma:migrate:status
```

Optional Prisma UI:

```bash
npm run prisma:studio
```

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```
