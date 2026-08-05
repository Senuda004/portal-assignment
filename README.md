# DEALPORT Admin Dashboard

A full-stack e-commerce admin dashboard built with NestJS + Prisma (backend) and Next.js App Router + Tailwind CSS (frontend), using Supabase PostgreSQL.

## Architecture

```
dealport-admin/
├── apps/
│   ├── backend/    # NestJS API
│   └── frontend/   # Next.js App
├── .env.example
└── README.md
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | NestJS, TypeScript, Prisma, JWT |
| Database | PostgreSQL (Supabase) |
| Frontend | Next.js 14 App Router, TypeScript, Tailwind CSS |
| Charts | Recharts |
| Forms | React Hook Form + Zod |

## Seed Credentials

| Email | Password |
|-------|----------|
| `admin@dealport.com` | `Admin@123` |

## Local Setup

### Prerequisites
- Node.js 18+
- npm 9+
- A Supabase project (or local PostgreSQL)

### 1. Clone & Install

```bash
git clone https://github.com/Senuda004/portal-assignment.git
cd portal-assignment
npm install
```

### 2. Backend Environment

```bash
cp apps/backend/.env.example apps/backend/.env
# Edit apps/backend/.env with your Supabase credentials
```

### 3. Database Setup

```bash
cd apps/backend
npx prisma migrate deploy
npx prisma db seed
```

### 4. Frontend Environment

```bash
cp apps/frontend/.env.example apps/frontend/.env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:3001
```

### 5. Run Development Servers

```bash
# From root
npm run dev
# Backend: http://localhost:3001
# Frontend: http://localhost:3000
# Swagger: http://localhost:3001/api
```

## API Documentation

Swagger UI available at `http://localhost:3001/api` when running locally.

## Design Notes

- **Stat cards, Transaction table, Sales by Country, Weekly chart**: Static seeded values matching the Figma design (documented above)
- **Top Products widget, Best Selling table, Add New Product panel**: Live data from NestJS API
- **Image upload**: URL string stub — the form accepts an image URL which is stored in the database. No file upload server is configured.
- **Chart**: Recharts AreaChart with static 7-day data array

## Deployment

| Service | Platform |
|---------|----------|
| PostgreSQL | Supabase |
| NestJS API | Railway |
| Next.js | Vercel |
