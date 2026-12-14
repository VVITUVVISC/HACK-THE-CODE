# Deployment Guide — Vercel + Supabase

## 1. Deploy Supabase Edge Functions & Secrets

1. Install and log in to the Supabase CLI:
   ```bash
   npx supabase login
   npx supabase link --project-ref <YOUR_PROJECT_REF>
   ```
2. Push migrations and seed data (if not applied via SQL Editor):
   ```bash
   npx supabase db push
   ```
3. Configure Edge Function secrets (**never** expose `SUPABASE_SERVICE_ROLE_KEY` in frontend `.env`):
   ```bash
   npx supabase secrets set SUPABASE_URL="https://<YOUR_PROJECT_REF>.supabase.co"
   npx supabase secrets set SUPABASE_SERVICE_ROLE_KEY="<YOUR_SERVICE_ROLE_KEY>"
   ```
4. Deploy all 8 Edge Functions:
   ```bash
   npx supabase functions deploy register-participant --no-verify-jwt
   npx supabase functions deploy start-attempt --no-verify-jwt
   npx supabase functions deploy get-attempt-state --no-verify-jwt
   npx supabase functions deploy submit-round-answer --no-verify-jwt
   npx supabase functions deploy use-hint --no-verify-jwt
   npx supabase functions deploy submit-final-code --no-verify-jwt
   npx supabase functions deploy expire-attempt --no-verify-jwt
   npx supabase functions deploy admin-actions
   ```

## 2. Deploy Frontend to Vercel

1. Push the repository to GitHub (confirm `.env` and `.local-dev-db.json` are excluded by `.gitignore`).
2. Import the GitHub repository in **Vercel**.
3. Set Environment Variables in Vercel Project Settings:
   - `VITE_SUPABASE_URL` = `https://<YOUR_PROJECT_REF>.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = `<YOUR_SUPABASE_ANON_KEY>`
   - `VITE_USE_LOCAL_BACKEND` = `false`
4. `vercel.json` is preconfigured with SPA rewrites (`/(.*) -> /index.html`) so refreshing any route (`/event`, `/how-it-works`, `/hunt/round-3`, `/admin/dashboard`, etc.) works reliably, plus security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`).
5. Trigger deployment and verify `/`, `/leaderboard`, and `/admin/login`.
