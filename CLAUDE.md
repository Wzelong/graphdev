# CLAUDE.md

## What Is This

**Pulse** — a team workspace app (Next.js + TypeScript + shadcn/ui + Tailwind + Drizzle + SQLite + Zod).

Also a **structured test repo for GraphDev** — a system that parses code into graphs, clusters modules, tracks evolution across commits, and analyzes PRs. **How the codebase is structured and evolves matters as much as what it does.**

## Core Rule

Each commit = one feature/domain. No more, no less.

- Only add files used in the current commit
- No future folders, unused schemas, or placeholder logic
- Keep domain boundaries clean and explicit

## Structure

Organize by product domain, not technical layer:

```
features/<domain>/
  types.ts
  schema.ts
  queries.ts
  mutations.ts
```

Domains: auth, workspace, projects, tasks, comments, notifications, dashboard, search, settings.

## Code Style

- Simple, concise, minimal comments
- Clear naming, deep modules, information hiding
- No abstraction for abstraction's sake
- If shadcn/ui can do it, don't add a dependency
- No emoji anywhere

## UI

Clean, modern, consistent — good enough to demo. Don't over-polish animations or overbuild interactions.

## Commit Sequence

1. app shell and design system
2. authentication and current user
3. workspaces and member roles
4. project management
5. task management and assignees
6. task comments and activity log
7. notifications inbox
8. dashboard insights
9. global search
10. user settings and preferences

## Validation

**Always run `npm run build` after code changes.** A task is not done until the build passes.
