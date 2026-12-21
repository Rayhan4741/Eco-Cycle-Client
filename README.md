# Eco-Cycle-Client

Smart Waste Collection & Recycling Platform — Next.js App Router Frontend.

## Tech Stack
- Next.js 15 (App Router) & React 19
- TypeScript & Tailwind CSS v4
- Better Auth React Client (JWT)
- Recharts, Framer Motion, React Hook Form & Zod

## Environment Variables
Copy `.env.example` to `.env.local` and configure `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_AUTH_URL`.

## Public & Auth Routes
- `/`, `/about`, `/services`, `/waste-categories`, `/login`, `/register`

## Role Dashboards
- Customer: `/dashboard` (pickup wizard, tracking, SSLCommerz payments, profile)
- Operator: `/operator/dashboard` (scheduling, weighing, recycling)
- Admin: `/admin/dashboard` (analytics, categories, operators, areas, requests)

## Scripts
- `npm run dev` — start development server
- `npm run build` — production build
- `npm start` — run production server

## Deployment
Deploy directly to Vercel by setting `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_AUTH_URL` to your live Express backend URL.
