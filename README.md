# kapan?

Find a time everyone can make. One person creates an event, shares the link in
the group chat, friends paint when they're free, someone locks in the winner.

No accounts. The link is the only thing you need.

## How it works

- **Mode 2 — paint the grid** (built first): the organiser picks up to 14 candidate
  dates and an hour window; everyone drags across a grid to mark when they're free.
- **Mode 1 — pick from options** (later): the organiser proposes a handful of
  specific slots; everyone ticks yes / maybe / no.

## Decisions worth knowing

- **One timezone.** Everything is Jakarta (WIB) wall-clock time. Dates are stored
  as `YYYY-MM-DD` strings and hours as integers — never as instants, so nothing is
  ever converted. If you need cross-timezone, this is the assumption to unpick.
- **1-hour slots.** Nobody decides a hangout at 30-minute precision.
- **14 dates × ~14 hours, max.** These caps exist so the grid fits a phone screen
  with no scrolling in either axis — which is why the grid is rendered dates-as-rows,
  hours-as-columns. Drag-to-paint never fights page scroll.
- **Names, not accounts.** localStorage remembers who you are on that device.
  Anyone with the link can respond, and can finalise or un-finalise the event.
  The threat model is your friends.
- **Event settings are immutable** after creation. Wrong dates → make a new event.

## Setup

```bash
npm install
cp .env.example .env   # fill in DATABASE_URL from Neon (pooled connection string)
npm run db:migrate
npm run dev
```

## Scripts

| | |
|---|---|
| `npm run dev` | dev server |
| `npm run build` / `start` | production build |
| `npm run typecheck` | route typegen + `tsc --noEmit` |
| `npm run lint` | eslint |
| `npm run db:generate` | generate a migration from `src/db/schema.ts` |
| `npm run db:migrate` | apply migrations |

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind v4 · Drizzle ORM · Neon Postgres
