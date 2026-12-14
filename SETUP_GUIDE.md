# Setup Guide — HACK THE CODE

## 1. Local Installation

1. Ensure **Node.js 20+** (tested on Node 24) and **npm** are installed.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
4. Leave `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` empty to run in **Local Dev Mode**, or populate them with your Supabase project values for production backend mode.
5. Start the app:
   ```bash
   npm run dev
   ```
6. Create your local admin account (never hardcoded):
   ```bash
   npm run dev:create-admin
   ```

## 2. Supabase Database Setup

1. Create a new project in [Supabase](https://supabase.com).
2. Open the **SQL Editor** in your Supabase Dashboard (or use the Supabase CLI `supabase db push`).
3. Execute `supabase/migrations/0001_initial_schema.sql` to create all 15 tables, indexes, triggers, `public_leaderboard` view, and Row Level Security policies.
4. Execute `supabase/seed.sql` to insert the default `HACK THE CODE` event (`2026-12-15`, `Asia/Kolkata`), default scoring/rules/FAQs, and all **10 linked question sets** (3 Easy, 4 Medium, 3 Hard).
5. Enable **Realtime** for `results` and `event_settings` tables in Supabase Database Replication settings so the public leaderboard updates live.

## 3. Creating the First Owner Administrator in Supabase

Do **not** enable public signups (`enable_signup = false` in `supabase/config.toml`).

1. In Supabase Dashboard, go to **Authentication → Users → Add User → Create new user**.
2. Enter the owner organizer's email and a strong password, and check **Auto Confirm User**.
3. Copy the new user's **UUID** (`auth.users.id`).
4. Run this SQL in the Supabase **SQL Editor**:
   ```sql
   INSERT INTO public.admin_users (auth_user_id, email, full_name, role, is_active)
   VALUES (
     '<PASTE_AUTH_USER_UUID_HERE>',
     'organizer@vvit.edu.in',
     'VVIT Council Lead',
     'owner',
     TRUE
   );
   ```
5. Log in at `/admin/login`. Once signed in as `'owner'`, you can add or deactivate additional `'admin'` accounts from **Admin → Manage Admins**.
