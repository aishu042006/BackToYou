# BackToYou

> **Your item comes back to you.**

An AI-assisted Lost and Found platform built with React, Vite, TypeScript, Tailwind CSS, Framer Motion, and Supabase.

## Tech Stack
- **Frontend:** React, Vite, TypeScript, Tailwind CSS, Framer Motion, Lucide React, React Router
- **Backend & Auth:** Supabase PostgreSQL, Supabase Auth, Row Level Security (`supabase/migrations/001_initial_schema.sql`)

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-publishable-or-anon-key
   VITE_APP_NAME=BackToYou
   VITE_DEMO_MODE=false
   ```
3. Apply `supabase/migrations/001_initial_schema.sql` in your Supabase SQL Editor.
4. Start the development server:
   ```bash
   npm run dev
   ```
