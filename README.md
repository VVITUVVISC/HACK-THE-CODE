# HACK THE CODE — VVIT Council Intramurals

> **"Find the clues. Crack the code. Unlock the treasure."**  
> *"Three rounds. Two clues. One final challenge."*

A production-ready, full-stack retro cyberpunk digital treasure hunt and Python debugging competition platform built for **VVIT Council Intramurals (15 December 2026)**.

## Architecture Highlights

- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, Framer Motion, GSAP + ScrollTrigger, Lenis smooth scroll, Monaco Editor, Lucide React, and Pyodide inside an isolated Web Worker (`src/workers/pyodideWorker.ts`).
- **Backend (Production):** Supabase PostgreSQL (15 tables + `public_leaderboard` view), Row Level Security on every table, Supabase Auth (admin-only email/password), Supabase Realtime, and 8 Supabase Edge Functions.
- **Security:** Correct answers and hidden test cases live strictly in `question_answers` (no public RLS read access) and are validated server-side using a pure TypeScript restricted Python sandbox evaluator (`codeValidator.ts`, zero `eval()`). Hardcoded output tricks like `print("GOLD")` are rejected against hidden test cases.
- **Local Development Mode:** When `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are blank, the Vite dev server activates a Node-only local API middleware (`server/localApiPlugin.ts`) so the full competition and admin console can be tested locally without bundling answers or credentials into `dist/`.

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

To create your first local organizer admin account (after starting `npm run dev` once):

```bash
npm run dev:create-admin
```

## Scripts

- `npm run dev` — Start local Vite dev server + local API middleware
- `npm run build` — Typecheck (`tsc -b`) and build production bundle (`dist/`)
- `npm run lint` — Run ESLint across the codebase
- `npm run test` — Run Vitest unit & component tests
- `npm run verify:questions` — Run Python 3 verification against all 10 linked question sets
- `npm run dev:create-admin` — Create or update a local dev organizer account

## Documentation

- [SETUP_GUIDE.md](./SETUP_GUIDE.md) — Local & Supabase setup + first admin account creation
- [ADMIN_GUIDE.md](./ADMIN_GUIDE.md) — Event organizer runbook for competition day
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) — Supabase Edge Functions + Vercel deployment guide
