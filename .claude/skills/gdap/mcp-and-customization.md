# MCP and Customization Reference

## MCP Client (GitLab connects to external services)

GitLab Duo Agentic Chat connects to external MCP servers (Jira, Slack, AWS, Grafana) for natural language queries across systems.

### Setup
1. Enable feature preview: Group settings > GitLab Duo > "Turn on experiment and beta features"
2. Enable MCP for your group
3. Create `mcp.json` config file
4. Install IDE extension (VS Code GitLab Workflow 6.35.6+)

### Config Locations
| Scope | Path |
|-------|------|
| User (macOS/Linux) | `~/.gitlab/duo/mcp.json` |
| User (Windows) | `C:\Users\<username>\AppData\Roaming\GitLab\duo\mcp.json` |
| Workspace | `.gitlab/duo/mcp.json` (project root) |

### Config Format
```json
{
  "mcpServers": {
    "stdio-server": {
      "type": "stdio",
      "command": "path/to/server",
      "args": ["--arg1", "value1"],
      "env": { "ENV_VAR": "value" }
    },
    "http-server": {
      "type": "http",
      "url": "http://localhost:3000/mcp"
    },
    "sse-server": {
      "type": "sse",
      "url": "http://localhost:3000/mcp/sse"
    }
  }
}
```

### Best Practices
- Use MCP servers that require OAuth, not plain-text tokens
- Only enable servers you actually use and trust
- Test locally before sharing across teams
- Store workspace config with Code Owners approval

## MCP Server (External AI tools connect to GitLab)

External tools like Cursor and Claude Desktop connect to your GitLab instance via OAuth 2.0.

### Supported Operations
- Issues: get details, create new
- Merge requests: view details, commits, file changes
- Pipelines: list jobs and pipelines
- Server info: check MCP server version

### Prerequisites
- Node.js, npm, npx globally accessible
- Feature flags: `mcp_server` and `oauth_dynamic_client_registration`

### Config (add to AI tool's MCP config)
```json
{
  "mcpServers": {
    "GitLab": {
      "command": "npx",
      "args": [
        "mcp-remote",
        "https://<your-gitlab-instance>/api/v4/mcp",
        "--static-oauth-client-metadata",
        "{\"scope\": \"mcp\"}"
      ]
    }
  }
}
```

First connection auto-registers OAuth app and opens browser for authorization.

## Custom Rules

Instructions for agents/flows ensuring consistent chat behavior.

### Locations
| Scope | Path | Priority |
|-------|------|----------|
| User | `~/.gitlab/duo/chat-rules.md` | Lower |
| Workspace | `.gitlab/duo/chat-rules.md` | Higher (overrides user) |

### Example
```markdown
- Use Vue 3 Composition API with `<script setup>`
- Always include TypeScript types for props
- Use scoped styles with SCSS
- Keep components under 300 lines
- Include accessibility attributes (aria-*, role)
```

### Best Practices
- Be specific: "Use single quotes" beats "follow style guide"
- List most important rules first
- Make rules actionable for AI
- Avoid contradicting actual codebase style
- Use Code Owners to protect changes

## AGENTS.md

Industry-standard file for customizing agent behavior across all agents and flows (foundational and custom). Recognized by other AI tools (e.g., Claude Code).

### Locations
| Scope | Path |
|-------|------|
| User (macOS/Linux) | `~/.gitlab/duo/AGENTS.md` |
| User (Windows) | `%APPDATA%\GitLab\duo\AGENTS.md` |
| Workspace | `AGENTS.md` (project root) |
| Subdirectory | `AGENTS.md` in subdirectories (monorepo) |

Instructions from all levels are combined. Requires GitLab 18.8+, VS Code extension 6.60+, JetBrains plugin 3.26.0+.

### Controls
- Agent personality and tone
- Project-specific instructions
- Coding standards and conventions
- Tool usage preferences
- Output formatting requirements
- Repository structure documentation

### Difference from Custom Rules
- Custom rules: consumed by chat only (foundational/custom agents)
- AGENTS.md: consumed by all agents, flows, and external AI tools
- Use AGENTS.md for cross-context instructions

## Custom Review Instructions

Guidelines for the Code Review foundational flow, targeted by file type.

### Location
`.gitlab/duo/mr-review-instructions.yaml` (workspace only)

### Format
```yaml
instructions:
  - name: Ruby Style Guide
    fileFilters:
      - "*.rb"
      - "lib/**/*.rb"
      - "!spec/**/*.rb"
    instructions: |
      1. Ensure all methods have proper documentation
      2. Follow Ruby style guide conventions
      3. Prefer symbols over strings for hash keys

  - name: TypeScript Source Files
    fileFilters:
      - "**/*.ts"
      - "!**/*.test.ts"
    instructions: |
      1. Ensure proper TypeScript types (avoid 'any')
      2. Follow naming conventions
      3. Document complex functions
```

### Best Practices
- Use numbered, specific instructions
- Use glob patterns to target file types
- Exclude test files where appropriate
- Protect with Code Owners

## Quick Reference

| Tool | Best For | Location |
|------|----------|----------|
| Custom Rules | Chat response style/behavior | `~/.gitlab/duo/chat-rules.md` or `.gitlab/duo/chat-rules.md` |
| AGENTS.md | Standards across chat, flows, external AI | `~/.gitlab/duo/AGENTS.md` or `AGENTS.md` (root) |
| Review Instructions | Code review by file type | `.gitlab/duo/mr-review-instructions.yaml` |
| System Prompts | Individual agent behavior | AI Catalog when creating agent |
| MCP Config | External tool connections | `~/.gitlab/duo/mcp.json` or `.gitlab/duo/mcp.json` |
