# GitLab Duo Agent Platform Guide

GitLab Duo Agent Platform is an AI orchestration layer that embeds specialized agents throughout the software development lifecycle. It enables asynchronous, many-to-many collaboration between developers and AI agents across DevSecOps, with full project context spanning code, issues, epics, merge requests, CI/CD pipelines, wikis, analytics, and security scans.

## Architecture

Four ways to interact with the platform:

| Method | Description |
|--------|-------------|
| **Agentic Chat** | Interactive chat panel in GitLab UI or IDE with foundational and custom agents |
| **Custom Flows** | Mention or assign flows in issues/MRs to trigger async multi-step workflows via runner execution |
| **Foundational Flows** | GitLab-maintained workflows (Developer, Code Review, Fix Pipeline, etc.) triggered via UI buttons or IDE |
| **External Agents** | Mention or assign external AI agents (Claude Code, OpenAI Codex) in issues/MRs for async execution |

Management surfaces:

- **AI Catalog** -- Browse, create, and share agents and flows across your organization
- **Automate** -- Central hub for managing agents, flows, sessions, and triggers

## Key Concepts

| Term | Definition |
|------|-----------|
| Agent | Specialized AI assistant for specific tasks |
| Foundational Agent | Pre-built by GitLab (Duo, Planner, Security Analyst, Data Analyst) -- no setup required |
| Custom Agent | User-created with custom system prompts and tools |
| External Agent | External AI providers (Claude, OpenAI) integrated via mentions/assignments |
| Flow | One or more agents collaborating to solve a complex problem |
| Foundational Flow | Pre-built by GitLab (Issue to MR, Fix Pipeline, Convert Jenkins, Code Review, Software Development) |
| Custom Flow | YAML-defined workflow for team-specific automation |
| Trigger | Event that starts a flow (mention, assignment, reviewer assignment) |
| Session | Record of agent/flow activity with complete logs |
| MCP | Model Context Protocol for external integrations |
| AGENTS.md | Industry-standard file for customizing agent behavior |
| Custom Rules | Rules that customize Duo behavior in your IDE |

---

## 1. Agentic Chat

Primary interface for interacting with agents. Available in GitLab Web UI (Duo icon, top-right) and IDEs (VS Code, JetBrains, Visual Studio).

**Model selection** (GitLab 18.4+): Choose which LLM powers your conversation via the model dropdown. Configurable at group-level (Owner sets default) and user-level (when group allows). Currently Web UI only; IDE uses the group default.

**Agent selection**: Switch agents based on task:

| Agent | Purpose |
|-------|---------|
| GitLab Duo | General-purpose development (default). Code ops, project insights, debugging, refactoring |
| Planner | Product planning, epic breakdown, issue creation, triage |
| Security Analyst | Vulnerability triage, false positive identification, risk prioritization |
| Data Analyst | Query and visualize data across GitLab using GLQL |
| Custom | Team-specific agents you create |

**Capabilities**: Create/edit code, open MRs, query issues/epics/pipelines/security scans, triage and update work items, search codebase/wiki/docs, integrate external services via MCP.

---

## 2. Agents

### Foundational Agents

Available immediately, no setup required. Managed by GitLab.

- **GitLab Duo** -- General-purpose: code creation, MR management, issue triage, full SDLC context
- **Planner** -- Epic planning, issue breakdown, acceptance criteria generation
- **Security Analyst** -- Vulnerability triage, false positive detection, risk prioritization
- **Data Analyst** -- GLQL-powered queries, team performance analysis, trend visualization

### Custom Agents

Created through project/group settings or via the AI Catalog (Explore > AI Catalog > Agents > New agent).

Configuration:
1. Define a specific task/specialization
2. Set display name and description
3. Choose visibility (Private or Public) and managing project
4. Write a system prompt defining behavior, expertise, and communication style
5. Optionally limit tool access (read-only vs. read-write)

**System prompt best practices**:
- Be specific about role and responsibilities
- Define clear quality standards and constraints
- Include examples of expected output
- Keep prompts focused on one primary task
- Start with read-only permissions, test before granting write access

### External Agents

Run asynchronously on GitLab platform compute when triggered by mentions or assignments in issues/MRs.

Supported: **Anthropic Claude**, **OpenAI Codex**

```
@ai-codex Please implement this issue
```

**When to use**: Specialized AI capabilities, event-triggered automation (not interactive chat), compliance/data residency requirements.

Starting with GA, GitLab-managed credentials will be used -- no customer API key management needed.

### Agent Type Comparison

| Feature | Foundational | Custom | External |
|---------|-------------|--------|----------|
| Setup | None | System prompt config | Flow config |
| Availability | Immediate in Chat | After enabled in project | Platform compute |
| Customization | Limited (custom instructions) | Full via system prompt | Prompt customization |
| Interaction | Agentic chat | Agentic chat | Event-triggered, async |
| Best For | General dev tasks | Team-specific workflows | External AI integrations |

---

## 3. Flows

Flows orchestrate multi-step workflows executed on GitLab platform compute. They run asynchronously in the background.

**Agents work with you interactively. Flows work for you autonomously.**

| Aspect | Agents | Flows |
|--------|--------|-------|
| Interaction | Interactive chat | Autonomous execution |
| Execution | Real-time | Background processing |
| Trigger | User conversation | Events, button clicks |
| Complexity | Single-agent tasks | Multi-agent orchestration |

### Foundational Flows

| Flow | Access | Best For |
|------|--------|----------|
| Software Development | IDE Flows tab | Feature implementation, complex refactoring |
| Developer | "Generate MR with Duo" button on issues | Well-defined features, bug fixes |
| Fix CI/CD Pipeline | Failed pipeline interface | Pipeline debugging, CI/CD config issues |
| Convert to GitLab CI/CD | "Convert" button on Jenkinsfile | Jenkins migration |
| Code Review | Assign as reviewer on MR | Automated code review |
| SAST False Positive Detection | Security scan results | Filter false positives in SAST findings |

### Custom Flows

YAML-defined workflows created at Automate > Flows > New flow or via the AI Catalog.

**Trigger methods**:
- Mention in issue/MR comment: `@doc-generator Generate API docs for this feature`
- Assign to issue/MR: `/assign @doc-generator`
- Assign as reviewer: `/assign_reviewer @doc-reviewer`

**YAML structure**:

```yaml
version: "v1"
environment: ambient
components:
  - name: "implement_feature"
    type: AgentComponent
    prompt_id: "implementation_prompt"
    inputs:
      - from: "context:goal"
        as: "user_goal"
      - from: "context:project_id"
        as: "project_id"
    toolset:
      - "get_issue"
      - "get_repository_file"
      - "list_repository_tree"
      - "find_files"
      - "blob_search"
      - "create_file"
      - "create_commit"
      - "create_merge_request"
      - "create_issue_note"
    ui_log_events:
      - "on_agent_final_answer"
      - "on_tool_execution_success"
      - "on_tool_execution_failed"

prompts:
  - name: "Feature Implementation"
    prompt_id: "implementation_prompt"
    unit_primitives: []
    prompt_template:
      system: |
        You are an expert developer...
        Your task is to:
        1. Extract the issue IID from the goal
        2. Use get_issue with project_id={{project_id}} and issue_iid
        3. Analyze requirements
        4. Review existing codebase
        5. Implement the solution
        6. Create files, commit, and open MR
        7. Post summary comment to the issue
      user: |
        Goal: {{user_goal}}
        Project ID: {{project_id}}
      placeholder: history
      params:
        timeout: 300

routers:
  - from: "implement_feature"
    to: "end"

flow:
  entry_point: "implement_feature"
```

**Key YAML elements**:
- **components** -- Agents (AgentComponent) and deterministic steps
- **prompts** -- AI model behavior and instructions with template variables
- **routers** -- Control flow between components (sequential or conditional)
- **toolset** -- Which GitLab API tools agents can use

**Environment variables available to flows**:
- `AI_FLOW_CONTEXT` -- JSON context (MR diffs, issue descriptions, comments, threads)
- `AI_FLOW_INPUT` -- User's prompt/comment text that triggered the flow
- `AI_FLOW_EVENT` -- Event type (mention, assign, assign_reviewer)

---

## 4. AI Catalog

Central repository for discovering, creating, and sharing agents and flows. Navigate to Explore > AI Catalog.

**Actions**: Discover, Create, Enable, Share, Duplicate.

### Enabling Agents/Flows

1. Browse the AI Catalog and click an agent/flow
2. Click "Enable in group" to add to your top-level group
3. Enable in your project to start using it

### Creating

- **Agents**: Explore > AI Catalog > Agents > New agent
- **Flows**: Explore > AI Catalog > Flows > New flow

### Visibility

| Level | Access | Discoverability |
|-------|--------|----------------|
| Private | Members with Developer+ role or group Owner | Not visible in catalog |
| Public | Anyone on instance | Appears in AI Catalog |

Start Private to test, move to Public once validated.

### Versioning

- GitLab auto-creates versions on updates (semantic versioning, minor increments)
- Versions are immutable
- Enabling pins to the latest version at that time
- Updates are never automatic -- you opt-in to new versions
- Update via Automate > Agents/Flows > select > Update button

**Naming best practices**: Use clear, descriptive names (e.g., `security-code-review`, `api-documentation-generator`). Avoid generic names.

---

## 5. Automate

Central hub for managing AI workflows in your project. Navigate to Project > Automate.

### Sections

| Section | Purpose |
|---------|---------|
| Agents | View, create, manage agents (Enabled + Managed tabs) |
| Flows | View, create, manage flows (Enabled + Managed tabs) |
| Triggers | Configure event-based automation |
| Sessions | Monitor execution with detailed logs |

### Triggers

Event-driven automation that executes agents/flows when GitLab events occur.

| Trigger Type | Example |
|-------------|---------|
| Mention | `@ci-cd-optimizer` in a comment |
| Assign | `/assign @ci-cd-optimizer` or via UI |
| Assign Reviewer | `/assign_reviewer @ci-cd-optimizer` or via UI |

**Execution flow**: Event occurs > Trigger identifies the flow > Flow runs, session created > Results posted back to issue/MR.

### Sessions

Every execution creates a session with full transparency.

**Status types**: Created, Running, Finished, Failed, Input Required.

**Tabs**:
- **Activity** -- Step-by-step execution, agent actions, tools used, results
- **Details** -- Complete runner job logs, full execution context

Navigate to Automate > Sessions to view all sessions.

---

## 6. MCP Integration

Model Context Protocol connects AI with external data and tools through a standardized, secure interface. GitLab supports both client and server modes.

### GitLab as MCP Client

Duo Agent Platform connects to external MCP servers (Jira, Slack, AWS, Grafana, etc.), enabling natural language queries across systems from within your IDE.

**Setup**:

1. Enable feature preview in Group settings > GitLab Duo > "Turn on experiment and beta features"
2. Enable MCP for your group
3. Create `mcp.json`:
   - macOS/Linux: `~/.gitlab/duo/mcp.json`
   - Windows: `C:\Users\<username>\AppData\Roaming\GitLab\duo\mcp.json`
   - Workspace: `.gitlab/duo/mcp.json` in project root
4. Install IDE extension (VS Code GitLab Workflow 6.35.6+)

**Configuration format**:

```json
{
  "mcpServers": {
    "server-name": {
      "type": "stdio",
      "command": "path/to/server",
      "args": ["--arg1", "value1"],
      "env": {
        "ENV_VAR": "value"
      }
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

### GitLab as MCP Server

External AI tools (Cursor, Claude Desktop) connect to your GitLab instance via OAuth 2.0.

**Supported operations**: Issues (get/create), Merge requests (view details/commits/file changes), Pipelines (list jobs/pipelines), Server info.

**Prerequisites**: Node.js, npm, npx globally accessible.

**Feature flags**: Enable `mcp_server` and `oauth_dynamic_client_registration`.

**Configuration** (add to your AI tool's MCP config):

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

On first connection, the tool auto-registers as an OAuth application and opens a browser for authorization.

**MCP best practices**:
- Use MCP servers that require OAuth, not plain-text tokens
- Only enable servers you actually use and trust
- Test locally before sharing across teams
- Store workspace config in `.gitlab/duo/mcp.json` with Code Owners approval

---

## 7. Customization

Customization operates at three levels: User (all projects), Workspace (specific project), and Project (agents/flows you create).

### Custom Rules

Instructions for agents/flows ensuring consistent behavior (e.g., coding style, test execution).

| Scope | Location |
|-------|----------|
| User | `~/.gitlab/duo/chat-rules.md` |
| Workspace | `.gitlab/duo/chat-rules.md` (project root) |

Workspace rules override user-level rules for that project.

Example:
```markdown
- Use Vue 3 Composition API with `<script setup>`
- Always include TypeScript types for props
- Use scoped styles with SCSS
- Keep components under 300 lines
- Use kebab-case for component names
```

**Best practices**: Be specific ("Use single quotes" > "follow style guide"). Prioritize important rules first. Make rules actionable for AI. Avoid contradicting your actual codebase style.

### AGENTS.md

Industry-standard file for customizing agent behavior across all agents and flows (foundational and custom). Unlike custom rules, AGENTS.md is consumed by all agents/flows and recognized by other AI tools.

| Scope | Location |
|-------|----------|
| User | `~/.gitlab/duo/AGENTS.md` |
| Workspace | `AGENTS.md` in project root |
| Subdirectory | `AGENTS.md` in subdirectories (monorepo support) |

Instructions from all applicable levels are combined. Requires GitLab 18.8+, VS Code extension 6.60+, JetBrains plugin 3.26.0+.

**Controls**: Agent personality/tone, project-specific instructions, coding standards, tool usage preferences, output formatting, repository structure documentation.

### Custom Review Instructions

Guidelines for the Code Review foundational flow, targeted by file type.

Location: `.gitlab/duo/mr-review-instructions.yaml` (workspace only)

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

### Quick Reference

| Tool | Best For | Location |
|------|----------|----------|
| Custom Rules | Chat response style/behavior | `~/.gitlab/duo/chat-rules.md` (user) or `.gitlab/duo/chat-rules.md` (workspace) |
| AGENTS.md | Standards across chat, flows, and external AI tools | `~/.gitlab/duo/AGENTS.md` (user) or `AGENTS.md` (workspace root) |
| Custom Review Instructions | Code review standards by file type | `.gitlab/duo/mr-review-instructions.yaml` (workspace only) |
| System Prompts | Individual agent behavior | AI Catalog when creating an agent |
| MCP Configuration | External tool connections | `~/.gitlab/duo/mcp.json` (user) or `.gitlab/duo/mcp.json` (workspace) |
| Custom Agents | Specialized team-specific agents | Automate > Agents or AI Catalog |
| Custom Flows | Multi-agent workflow orchestration | Automate > Flows or AI Catalog |
