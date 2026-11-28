# BAUST Cover Page Generator — VS Code Extension

Generate **Bangladesh Army University of Science and Technology (BAUST)** cover pages directly inside VS Code and expose them to AI agents via **VS Code Language Model Tools** and a built-in **MCP Server**.

## Supported Cover Pages
- **Lab Report** (`lab-report`)
- **Assignment** (`assignment`)
- **Project Proposal** (`project-proposal`)
- **Project Report** (`project-report`)
- **Index Page** (`index-page`)

Includes all 10 BAUST departments, 205 faculty members from `baust.edu.bd`, default courses, and student presets.

## For AI Agents

### 1. Native VS Code Language Model Tools
Available automatically in VS Code Agent Mode (Copilot / compatible VS Code agents):
- `baust_list_presets` (`#baustPresets`) — Query BAUST departments, teachers (filterable by `department` or `search`), courses, and student presets.
- `baust_generate_cover_page` (`#baustCoverPage`) — Generate `.docx` and/or printable `.html` cover pages directly in the workspace (with optional `openPreview: true`).

### 2. Built-in MCP Server (`dist/mcp-server.js`)
Registered automatically via `mcpServerDefinitionProviders` in VS Code 1.99+, and usable from any MCP-compatible AI agent (Antigravity, Claude Code, Cursor, Windsurf, Cline).

Run **Command Palette → `BAUST: Copy MCP Server Config for AI Agents`** to copy the `mcpServers` JSON snippet, or configure:
```json
{
  "mcpServers": {
    "baust-coverpage": {
      "command": "node",
      "args": ["<path-to-extension>/dist/mcp-server.js"]
    }
  }
}
```

## For Interactive Use
Run **Command Palette → `BAUST: Open Cover Page Generator`** to open the interactive form + live A4 preview panel and save `.docx` or printable `.html` files.
