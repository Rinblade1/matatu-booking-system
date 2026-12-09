# Safiri — multi-SACCO matatu booking frontend

Next.js 15 (App Router) · TypeScript · Tailwind · Framer Motion · TanStack Query · React Hook Form + Zod.

## Run
```bash
cp .env.example .env.local   # set NEXT_PUBLIC_API_URL and NEXT_PUBLIC_WS_URL
npm install
npm run dev
```

## Principles
- **Backend is the source of truth.** No SACCOs, fares, vehicles or seats are hardcoded. Seat map is drawn from `vehicle.layout`; status comes from `/trips/:id/seats` plus WebSocket pushes.
- **Seats are held before payment** (`POST /trips/:id/holds`), with a visible countdown.
- **Payment status is polled from the backend**; success is never assumed.
- Route guard (`src/middleware.ts`) is UX only; enforce roles and SACCO scoping on the API.
- Reduced motion is honoured globally (`MotionConfig reducedMotion="user"` + CSS).

## Structure
```
src/app/            routes: (public) home/search/trips/checkout/tickets/policies, login, register, passenger, sacco, admin, staff
src/components/     ui/ primitives, SeatMap, SearchForm, TripCard, DashboardShell, Dashboard (stats + table)
src/services/       typed API calls     src/lib/api.ts   fetch client
src/hooks/          useSeatSocket, useCountdown
src/lib/resources.ts  dashboard sections: endpoints + columns
docs/               API_CONTRACT.md, TESTING.md
```

## Status (honest)
Done: public booking flow, ticket, auth forms, role dashboards with live stats/lists, conductor check-in.
Not yet: create/edit forms for vehicles, drivers, routes, trips, fares and approvals; password/security settings page; PDF is backend-generated; automated tests; this scaffold has not been installed or compiled yet — run `npm install && npm run typecheck` first and fix any drift.

## Hero photo
`/public/hero/fleet.svg` is the built-in matatu + bus illustration. To use a real photo, drop a licensed image at `public/hero/hero.jpg` (≥1920×1000, landscape, vehicles on the right). The navy overlay and text-contrast gradient are applied automatically.

## Favicon
`src/app/icon.svg` (blue italic S on white), plus `apple-icon.png` and `favicon.ico`.

## Loading feedback
Buttons show shimmer + spinner + progress label (`loadingText`), a top progress bar shows any in-flight request (`TopLoader`), and M-Pesa waiting shows pulsing rings.
