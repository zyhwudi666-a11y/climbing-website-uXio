# Canva Plugin Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a validated repo-local Codex plugin named `canva` that connects to Canva's official remote MCP service.

**Architecture:** The plugin manifest points to a companion `.mcp.json`. The MCP file contains only the public Canva endpoint; authentication is deferred to first use. A repo-local marketplace entry points to `./plugins/canva`.

**Tech Stack:** Codex plugin manifest JSON, MCP JSON, Python scaffold and validator scripts.

**Spec:** `docs/superpowers/specs/2026-08-21-canva-plugin-design.md`

## Global Constraints

- Keep all plugin files under `project001-爬山网站`.
- Do not store Canva tokens, passwords, API keys, or user credentials.
- Do not modify existing web, API, or database code.
- Use normalized plugin name `canva` and strict semver `0.1.0`.
- Run the official plugin validator before completion.

### Task 1: Scaffold Plugin And Marketplace

**Files:**
- Create: `plugins/canva/.codex-plugin/plugin.json`
- Create: `plugins/canva/.mcp.json`
- Create: `.agents/plugins/marketplace.json`

**Interfaces:**
- `plugin.json` exposes `mcpServers: "./.mcp.json"`.
- `.mcp.json` exposes MCP server key `canva` with the official remote endpoint.
- Marketplace entry uses local source `./plugins/canva`, installation `AVAILABLE`, authentication `ON_INSTALL`, category `Productivity`.

- [ ] **Step 1: Run the official scaffold command**

```powershell
python 'C:\Users\Administrator\.codex\skills\.system\plugin-creator\scripts\create_basic_plugin.py' canva `
  --path 'C:\Users\Administrator\Documents\ChatGPT\爬山网站搭建\project001-爬山网站\plugins' `
  --with-mcp `
  --with-marketplace `
  --marketplace-path 'C:\Users\Administrator\Documents\ChatGPT\爬山网站搭建\project001-爬山网站\.agents\plugins\marketplace.json' `
  --marketplace-name project-local
```

Expected: scaffold creates the three files and no credentials.

- [ ] **Step 2: Set Canva-specific manifest metadata and MCP endpoint**

Update `plugin.json` metadata to describe Canva and retain `mcpServers: "./.mcp.json"`. Set `.mcp.json` to:

```json
{
  "mcpServers": {
    "canva": {
      "type": "http",
      "url": "https://mcp.canva.com/mcp"
    }
  }
}
```

The endpoint is public configuration; OAuth remains managed by Codex on first use.

- [ ] **Step 3: Validate JSON structure and plugin manifest**

```powershell
python 'C:\Users\Administrator\.codex\skills\.system\plugin-creator\scripts\validate_plugin.py' `
  'C:\Users\Administrator\Documents\ChatGPT\爬山网站搭建\project001-爬山网站\plugins\canva'
```

Expected: validator exits 0 and reports no manifest errors or TODO placeholders.

- [ ] **Step 4: Verify marketplace entry and repository scope**

```powershell
Get-Content -Raw '.agents\plugins\marketplace.json' | ConvertFrom-Json | ConvertTo-Json -Depth 8
git status --short
```

Expected: marketplace contains one `canva` entry with complete policy/category fields; changes are limited to the plan/spec and new plugin files.

### Task 2: Update Project Memory

**Files:**
- Modify: `MEMORY_INDEX.md`
- Modify: `PROGRESS.md`
- Modify: `NEXT_TASKS.md`
- Modify: `DECISIONS.md`

- [ ] **Step 1: Record the completed plugin integration**

Add a concise entry naming the plugin path, official MCP endpoint, OAuth behavior, and validation result. Do not copy command logs or credentials.

- [ ] **Step 2: Re-read the updated memory files**

```powershell
Get-Content -Raw MEMORY_INDEX.md; Get-Content -Raw PROGRESS.md; Get-Content -Raw NEXT_TASKS.md; Get-Content -Raw DECISIONS.md
```

Expected: files remain concise and accurately describe the new highest-priority state.
