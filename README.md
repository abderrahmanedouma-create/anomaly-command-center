# Anomaly Command Center

Lean anomaly tracking for fulfillment operations, built with Next.js 15, Tailwind CSS, Prisma, and Supabase Postgres.

## Scripts

- `npm install`
- `npm run db:push`
- `npm run db:init` if your Supabase pooler URL prevents Prisma from creating tables directly
- `npm run db:seed`
- `npm run dev`
- `npm run build`

## Stack

- Next.js 15 App Router
- TypeScript
- Tailwind CSS
- Prisma ORM
- Supabase PostgreSQL

## Views

- `/anomalies`: filterable anomaly worklist with inline actions, metrics, creation modal, and shared slide-over detail panel
- `/kanban`: drag-and-drop board by anomaly status using the same slide-over panel
