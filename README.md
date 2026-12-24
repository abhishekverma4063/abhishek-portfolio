# Abhishek Verma — CyberDev Dual-Mode Portfolio & Admin CMS

A production-ready, **database-first + config-driven** developer portfolio built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Supabase (PostgreSQL + Storage)**, **react-icons**, **Zod**, and **Resend**.

## Key Features
- **Dual-Mode Sync (Database-First + Seed Fallback):** Reads live data from Supabase (`profile`, `projects`, `skills`, `experience`, `education`, `cv_files`). Falls back cleanly to `src/data/portfolio.ts` if Supabase isn't configured yet — **never** overwrites live DB edits on build or page load.
- **Full `/admin` CMS** protected by HMAC-signed HttpOnly cookie auth (`ADMIN_PASSCODE`):
  - **Create, Edit, Reorder (`sort_order`), Hide/Show (`is_visible`), Archive, Soft Delete (Trash + Restore), and Permanent Delete** (typed `DELETE` confirmation modal).
  - **Projects:** `liveUrl` renders a glowing **Live Demo** button when set and a clean **GitHub Only** badge when empty.
  - **Skills:** Live `iconKey` picker previewing real `react-icons` logos with safe fallback.
  - **Profile Editor:** Edit headline, tagline, bio badge, email, phone, GitHub, LinkedIn, WhatsApp, and hero metrics live.
  - **CV Manager:** Drag-and-drop PDF upload to Supabase Storage (`resumes` bucket), version history, preview lightbox, **Set Active**, archive, trash, and permanent delete.
  - **Backup JSON** download & **Import Missing Seed** button.
- **Standout UX Extras:**
  - **`Cmd / Ctrl + K` Command Palette** to jump to sections, open any project modal, copy email, preview/download CV, or open `/admin`.
  - **Live GitHub Pulse Widget** (`GET /api/github`) for `@abhishekverma4063`.
  - **Direct Contact Form** (`/api/contact`) powered by Resend + Zod with styled dark/emerald HTML email delivery.

## Setup (Supabase + Resend)

### 1. Create Supabase Database & Storage
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New Query**, paste the full contents of [`supabase/schema.sql`](supabase/schema.sql), and click **Run**.
3. Copy your project credentials from **Settings → API** into `.env.local`:

```powershell
Copy-Item .env.example .env.local
```

Set:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only — never prefix with `NEXT_PUBLIC_`)
- `ADMIN_PASSCODE`
- `RESEND_API_KEY`

### 2. Seed Initial Data (Code-Side Sync CLI)
```powershell
# Upsert new/updated items from src/data/portfolio.ts WITHOUT deleting DB-only rows
npm run seed:portfolio

# Insert ONLY missing slugs (never modifies existing /admin edits)
npm run seed:portfolio -- --insert-missing

# Explicitly prune DB rows removed from src/data/portfolio.ts
npm run seed:portfolio -- --prune
```

### 3. Run Locally
```powershell
npm run dev
```
- Public portfolio: `http://localhost:3000`
- Admin CMS: `http://localhost:3000/admin`
- Command Palette: Press **`Ctrl + K`** (or **`Cmd + K`**)

## API Routes
| Route | Method | Purpose |
| --- | --- | --- |
| `/api/portfolio` | `GET` | Live portfolio payload (`source: "supabase" \| "seed"`) |
| `/api/github` | `GET` | Cached GitHub profile & recent repo stats |
| `/api/contact` | `POST` | Zod-validated Resend email delivery |
| `/api/admin/auth/login` | `POST` | Verify `ADMIN_PASSCODE` & issue HttpOnly cookie |
| `/api/admin/auth/logout` | `POST` | Clear session cookie |
| `/api/admin/auth/session` | `GET` | Check session & Supabase status |
| `/api/admin/items/[resource]` | `GET`, `POST` | List/create `projects`, `skills`, `experience`, `education`, `profile` |
| `/api/admin/items/[resource]/[id]` | `PATCH`, `DELETE` | Edit, reorder, hide, archive, restore, soft delete, or `?hard=true` |
| `/api/admin/cv` | `GET`, `POST` | List versions / upload PDF to Supabase `resumes` bucket |
| `/api/admin/cv/[id]` | `PATCH`, `DELETE` | Set active, archive, restore, trash, or `?hard=true` (removes file from storage) |
| `/api/admin/seed` | `POST` | Trigger safe seed (`insert_missing` default) from `/admin` |

## Deploy to Vercel
Push to GitHub, import into Vercel, add the same environment variables from `.env.example`, and deploy.
