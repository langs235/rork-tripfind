# TripFind — Claude Code

The agent guide for this repo is shared across all agents (Claude Code, Codex, …) and lives
in a single source of truth. Read it in full before editing:

@AGENTS.md

Quick reminders (details in the guide above):
- **Stay in your lane** — `expo/` (frontend) or `supabase/` (backend). Don't cross silently.
- **Rork syncs from `main`** — merge to `main` deliberately, `git fetch origin main` + `--no-ff` first.
- Frontend: `bun`, `@/*` alias, `@/lib/supabase`, storage bucket `'media'`, `useTheme()`, Ionicons for new UI, no hardcoded colors.
- Backend: idempotent migrations, RLS private-by-default, JWT → BOLA → usage guard order.
- Security: never expose another user's email; clean up realtime subscriptions on unmount.
