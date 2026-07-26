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

## Plugin routing (Claude Code)

This repo enables four official Claude Code plugins (see
[`docs/claude-code-plugins.md`](docs/claude-code-plugins.md)). When a plugin is
**installed and loaded**, prefer it for the matching request; when it is **not**
installed, do the task natively — never block on a missing plugin, and never claim a
plugin ran when it didn't.

| When the user asks for… | Prefer this plugin (if installed) | Fallback when not installed |
|---|---|---|
| a code review / PR review / "review my changes" | `code-review` | Do a thorough review directly |
| building/redesigning UI, screens, styling | `frontend-design` | Design/implement the UI directly (honor the theming + Ionicons conventions above) |
| a security scan / vulnerability check | `claude-security` | Audit for the §6 security invariants directly |
| a complex multi-step workflow that a Superpowers skill fits | `superpowers` | Do the work directly |

Notes:
- Plugins are invoked, not always-on: a `/command` runs when invoked; a skill triggers
  when the request matches its description; a hook fires on its event. Being installed
  ≠ running.
- Exact command/skill names come from `/plugin` → Installed → (select plugin). Don't
  invent command names — verify, or just perform the task.
- Plugins reach an agent only after they're installed in that Claude Code client (trust
  the folder → `/plugin`), and reach everyone only once this config is on `main`.
