---
name: gdap
description: GitLab Duo Agent Platform reference. Use when creating agents, writing flow YAML, configuring MCP, setting up triggers, customizing agent behavior with AGENTS.md or chat-rules.md, working with GitLab Duo Agentic Chat, or building custom flows and external agent integrations.
---

# GitLab Duo Agent Platform Quick Reference

## Architecture

Four interaction methods:

| Method | Description |
|--------|-------------|
| Agentic Chat | Interactive chat in GitLab UI or IDE with foundational/custom agents |
| Custom Flows | Mention/assign flows in issues/MRs for async multi-step workflows |
| Foundational Flows | GitLab-maintained workflows via UI buttons or IDE |
| External Agents | Mention/assign external AI (Claude, Codex, Amazon Q, Gemini) in issues/MRs |

## Agent Types

| Type | Interface | Setup | Best For |
|------|-----------|-------|----------|
| Foundational | Agentic Chat | None | General dev, planning, security, data analysis, pipelines |
| Custom | Agentic Chat | System prompt + tools | Team-specific workflows |
| External | Issues/MRs (async) | Flow config + service account | External AI integrations |

**Foundational Agents**: GitLab Duo (default), Planner, Security Analyst, Data Analyst, Pipeline Builder

**Custom Agent Creation**: Automate > Agents > New agent, or AI Catalog > Agents > New agent
- Define system prompt, select tools, set visibility (Private/Public)
- Enable in group first, then in projects

## Flow Types

| Type | Trigger | Best For |
|------|---------|----------|
| Software Development | IDE Flows tab | Feature implementation, refactoring |
| Developer | "Generate MR with Duo" on issues | Bug fixes, defined features |
| Fix CI/CD Pipeline | Failed pipeline UI | Pipeline debugging |
| Convert to GitLab CI/CD | "Convert" on Jenkinsfile | Jenkins migration |
| Code Review | Assign as reviewer | Automated code review |
| Custom | Mention/assign/reviewer | Team-specific automation |

## Custom Flow YAML (v1)

```yaml
version: "v1"
environment: ambient
components:
  - name: "component_name"
    type: AgentComponent
    prompt_id: "prompt_id"
    inputs:
      - from: "context:goal"
        as: "user_goal"
      - from: "context:project_id"
        as: "project_id"
    toolset:
      - "get_issue"
      - "create_merge_request"
    ui_log_events:
      - "on_agent_final_answer"
      - "on_tool_execution_success"

prompts:
  - name: "Prompt Name"
    prompt_id: "prompt_id"
    unit_primitives: []
    prompt_template:
      system: |
        System instructions with {{project_id}} placeholders...
      user: |
        Goal: {{user_goal}}
      placeholder: history
      params:
        timeout: 300

routers:
  - from: "component_name"
    to: "end"

flow:
  entry_point: "component_name"
```

**Component types**: AgentComponent (multi-turn LLM), DeterministicStepComponent (single tool, no AI), OneOffComponent (single-round with retry)

**Custom flow restrictions**: Only `ambient` environment, no `model` in prompts, no `response_schema_id`, no `stop` params

## Trigger Types

| Type | Example |
|------|---------|
| Mention | `@service-account` in comment |
| Assign | `/assign @service-account` |
| Assign Reviewer | `/assign_reviewer @service-account` |
| Pipeline Events | Pipeline state changes |

## MCP Configuration

Client config at `~/.gitlab/duo/mcp.json` (user) or `.gitlab/duo/mcp.json` (workspace):

```json
{
  "mcpServers": {
    "server-name": {
      "type": "stdio",
      "command": "path/to/server",
      "args": ["--arg1", "value1"],
      "env": { "ENV_VAR": "value" }
    }
  }
}
```

Server config for external AI tools connecting to GitLab:
```json
{
  "mcpServers": {
    "GitLab": {
      "command": "npx",
      "args": ["mcp-remote", "https://<instance>/api/v4/mcp",
               "--static-oauth-client-metadata", "{\"scope\": \"mcp\"}"]
    }
  }
}
```

## Customization Files

| File | Scope | Purpose |
|------|-------|---------|
| `~/.gitlab/duo/chat-rules.md` | User | Chat behavior rules |
| `.gitlab/duo/chat-rules.md` | Workspace | Project-specific chat rules |
| `~/.gitlab/duo/AGENTS.md` | User | Agent behavior (all agents/flows) |
| `AGENTS.md` (project root) | Workspace | Project-specific agent behavior |
| `.gitlab/duo/mr-review-instructions.yaml` | Workspace | Code review instructions by file type |

## Additional Resources

- [agents.md](agents.md) -- Foundational, custom, and external agent details, tool lists
- [flows.md](flows.md) -- Foundational and custom flows, execution config, CI/CD variables
- [flow-registry-v1.md](flow-registry-v1.md) -- Complete v1 YAML schema, component types, routers, prompts
- [mcp-and-customization.md](mcp-and-customization.md) -- MCP setup, custom rules, AGENTS.md, review instructions
