# LoanClarity

STEM education-loan transparency platform for students in India: see the real cost of a loan before you sign it.

**Live demo:** https://loan-clarity-wheat.vercel.app

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase)
![Google Gemini](https://img.shields.io/badge/AI-Google_Gemini-blue?logo=google)

## Features

- **College search** — find a college/course and see its cost picture in one place.
- **Cost dashboard** — total cost summary with a year-by-year breakdown.
- **EMI simulator** — monthly EMI, total interest, total payable, and moratorium interest from principal, rate, and tenure (`src/lib/emi.ts`).
- **Loan schemes** — scheme cards to compare available options.
- **AI advisor** — Gemini-powered chat that answers loan questions in context.
- **Alerts** — alert signup from the dashboard, delivered through an n8n webhook (`POST /api/alerts`).
- **Demo mode** — runs without Supabase/Gemini using fallback demo data, so the UI is explorable with zero setup.

## Tech stack

- **Framework:** Next.js 16 (App Router) · React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4
- **Database/auth:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`)
- **AI:** Google Gemini (`@google/genai`)
- **Automation:** n8n webhooks for alerts
- **Validation:** Zod
- **Deployment:** Vercel

## Architecture

- `src/app` — routes: `/` landing + search, `/dashboard` cost dashboard + EMI + schemes + AI chat, `/alerts`, `/profile`, plus API routes under `src/app/api`
- `src/components` — dashboard UI (cost summary, EMI simulator, scheme cards, year breakdown, AI chat widget, alert modal)
- `src/lib` — EMI maths, Gemini client, Supabase clients (browser + SSR), n8n webhook, env helpers
- `supabase` — `schema.sql` and `seed.sql` for the database
- `tests` — unit tests for the EMI calculation

Server routes read Supabase/Gemini/n8n configuration from environment variables; when they are absent the app falls back to demo data instead of failing.

## Getting started

```bash
git clone https://github.com/bEast3713/LoanClarity.git
cd LoanClarity
npm install
npm run dev
```

Open http://localhost:3000. This works immediately in demo mode.

### Full setup (optional)

1. Create a Supabase project and run `supabase/schema.sql`, then `supabase/seed.sql`, in the SQL editor.
2. Copy `.env.local.example` to `.env.local` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (recommended for server routes)
   - `GOOGLE_GEMINI_API_KEY` (AI advisor)
   - `N8N_WEBHOOK_URL` (alerts)

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Node test runner) |

## CI

GitHub Actions (`.github/workflows/ci.yml`) runs lint, tests, and a production build on every push and pull request.

Built by [Shubh Bansal](https://github.com/bEast3713).
