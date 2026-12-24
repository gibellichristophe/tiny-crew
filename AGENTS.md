# AGENTS.md

Guidelines for AI coding agents and humans working on Tiny Crew.

## Project

Tiny Crew is a macOS desktop app (Tauri v2, React, TypeScript, PixiJS).
It shows a pixel-art room where a crew of bots comes to life, driven by
Claude Code hooks and a small MCP server.

## Language

Everything in this repository is written in English: code, identifiers,
comments, documentation, commit messages, branch names, and pull requests.

## Repository structure

pnpm monorepo:

| Path                | Purpose                                       |
| ------------------- | --------------------------------------------- |
| `apps/desktop`      | Tauri + React + PixiJS app                    |
| `packages/mcp`      | MCP server (TypeScript, stdio)                |
| `packages/protocol` | Shared event types (`BotEvent`)               |

## Git workflow

- `main` holds stable code. `develop` is the integration branch.
- Every branch starts from `develop` and is merged back into `develop`.
- Branch names: `<type>/<short-description>` in kebab-case,
  for example `feat/local-server` or `docs/project-guidelines`.
- Commits follow Conventional Commits, in English, imperative mood:
  `feat: add local hook server`, not `added local hook server`.
- Common types: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`.
- Never commit `spikes/` (it holds local paths and session ids) or secrets.