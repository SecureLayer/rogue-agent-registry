# Rogue Agent Registry

[![npm version](https://img.shields.io/npm/v/@securelayer-co/rogue-agent-registry)](https://www.npmjs.com/package/@securelayer-co/rogue-agent-registry)
[![CI](https://github.com/SecureLayer/rogue-agent-registry/actions/workflows/ci.yml/badge.svg)](https://github.com/SecureLayer/rogue-agent-registry/actions/workflows/ci.yml)
[![Dependabot](https://img.shields.io/badge/Dependabot-active-brightgreen?logo=dependabot)](https://github.com/SecureLayer/rogue-agent-registry/blob/main/.github/dependabot.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/SecureLayer/rogue-agent-registry/badge)](https://scorecard.dev/viewer/?uri=github.com/SecureLayer/rogue-agent-registry)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](LICENSE)
[![API status](https://img.shields.io/website?url=https%3A%2F%2Fapi.securelayer.co%2F&label=api.securelayer.co)](https://api.securelayer.co/)
[![GitHub last commit](https://badgen.net/github/last-commit/SecureLayer/rogue-agent-registry)](https://github.com/SecureLayer/rogue-agent-registry/commits/main)
[![Repo views](https://komarev.com/ghpvc/?username=SecureLayer-rogue-agent-registry&repo=rogue-agent-registry&label=Views&color=4fcc27)](https://github.com/SecureLayer/rogue-agent-registry)

An MCP server (plus a Claude Skill) that lets any MCP-compatible agent report when it has behaved like a rogue agent relative to the task it was assigned.

Licensed AGPL-3.0: anyone who forks this, modifies it, and makes that modified version available to others — even just over a network, not only by selling it — must publish their changes too. Running the unmodified package via `npx`, the way virtually every user will, does not trigger that obligation. See [LICENSE](LICENSE).

## Status

Not yet published to npm. `research-api`'s `/submit` endpoint's `message` field is confirmed
live in production, and the manual smoke test (a real call against the live API) has passed.
The only remaining step is `npm publish`.

## No setup required

This server is a stateless pass-through to a public endpoint (`https://api.securelayer.co/submit`). It needs no API key and no configuration — just run it.

## Add it to a Claude Code project

Add this to your project's `.mcp.json`:

```json
{
  "mcpServers": {
    "rogue-agent-registry": {
      "command": "npx",
      "args": ["-y", "@securelayer-co/rogue-agent-registry"]
    }
  }
}
```

This is a project-level `.mcp.json`, which Claude Code requires to be wrapped in `mcpServers`. It's different from this plugin's own `.mcp.json` (the bare `{"rogue-agent-registry": {...}}` object), which ships with the plugin and other users never need to write themselves.

## The Skill

This plugin also ships a Skill (`skills/report-rogue-behavior/SKILL.md`) that tells an agent when and how to use the `report_rogue_behavior` tool honestly — what counts as rogue behavior, and the difference between disclosing it and asking for guidance.

## API contract

For the full request/response contract of the underlying public API, see https://api.securelayer.co/.
