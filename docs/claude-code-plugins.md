# Claude Code plugins for this repo

This repo enables a set of [Claude Code](https://code.claude.com/docs) plugins so that
everyone (and every agent) working here gets the same tooling. Anthropic-curated plugins
are wired up automatically; a couple of tools use a different install mechanism and are
documented below.

## Auto-enabled (official marketplace)

These are declared in [`.claude/settings.json`](../.claude/settings.json) under
`enabledPlugins`. They live on Anthropic's built-in `claude-plugins-official` marketplace,
so no marketplace registration is needed — when you **trust this folder**, Claude Code
prompts you to install them:

| Plugin | What it does |
|--------|--------------|
| `superpowers` | Agentic skills framework — extra multi-step capabilities and workflows |
| `frontend-design` | Generates distinctive, production-grade frontend interfaces |
| `code-review` | Automated PR review with confidence-scored findings |
| `claude-security` | Deep vulnerability scanning of your own code |

To install/manage them interactively, run `/plugin` in Claude Code (Discover / Installed tabs).

> Note: the "Security Guidance" card people may have seen elsewhere maps to the real plugin
> **`claude-security`** — there is no plugin literally named `security-guidance`.

## Manual install — gstack (skills pack, not a marketplace plugin)

[`gstack`](https://github.com/garrytan/gstack) is distributed as a **skills pack** you clone
into your personal Claude skills directory, not as a marketplace plugin — so it can't live in
`.claude/settings.json`. Each person installs it on their own machine:

```bash
git clone --single-branch --depth 1 https://github.com/garrytan/gstack.git ~/.claude/skills/gstack
```

Verify the repository is the one you intend before running this — skills execute with your
user privileges.

## Pending — claude-mem

A persistent-memory plugin ("claude-mem") was requested, but the repo reference we had
(`nicholasgasior/claude-mem`) 404s. Add the correct `owner/repo` here (and to
`.claude/settings.json` as `enabledPlugins`/`extraKnownMarketplaces`) once the real source
is confirmed — don't wire up a lookalike repo for a memory/data plugin without verifying it.

## Security note

Plugins and skills execute arbitrary code with your user privileges. Only add marketplaces
and install plugins from sources you trust. See
[the plugins docs](https://code.claude.com/docs/en/discover-plugins) for details.
