# Tiny Crew

A pixel-art crew of bots that comes to life while Claude Code works.

Tiny Crew is a macOS desktop app. When Claude Code runs a task, each agent
(the main agent, the planner, the code reviewer, and other subagents) appears
as a bot in a small room and is animated as it works, talks, waits for you,
or hits an error. Click a bot to see its current task.

> **Status:** early development. Nothing runs yet.

## How it works

- **Claude Code hooks** send events (tool use, subagent start and stop, etc.)
  to a local server inside the app.
- A small **MCP server** lets agents speak (speech bubbles) and report their
  progress.
- The app turns these events into bot animations.

## Requirements

- macOS
- [Rust](https://rustup.rs) (stable)
- [Node.js](https://nodejs.org) 24 or later
- [pnpm](https://pnpm.io) 10

## Getting started

```bash
git clone https://github.com/gibellichristophe/tiny-crew.git
cd tiny-crew
pnpm install

```

## Repository structure

| Path                | Purpose                         |
| ------------------- | ------------------------------- |
| `apps/desktop`      | Tauri + React + PixiJS app      |
| `packages/mcp`      | MCP server                      |
| `packages/protocol` | Shared event types              |

## Contributing

See [AGENTS.md](AGENTS.md) for project conventions.