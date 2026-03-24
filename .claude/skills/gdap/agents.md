# Agents Reference

## Foundational Agents

Pre-built by GitLab, available immediately. Managed at group/instance level.

### GitLab Duo (Default)
General-purpose development agent. Code ops, MR management, issue triage, full SDLC context.

### Planner
Product management and planning. Supports RICE, MoSCoW, WSJF prioritization frameworks.
- Work breakdown, epic/issue/task creation
- Dependency analysis, status reporting
- Backlog management, estimation

### Security Analyst (Ultimate)
Vulnerability management and security analysis.
- Vulnerability triage across scan types (SAST, DAST, container, dependency)
- Risk assessment with EPSS scores, CVE data, reachability analysis
- False positive identification, compliance reporting
- Can confirm/dismiss/revert vulnerabilities, create remediation issues

### Data Analyst (Beta)
Query and visualize data using GLQL.
- Volume analysis, team performance, trend analysis
- GLQL query generation for embedding in GitLab Markdown
- Limited to ~100 items per aggregation

### Pipeline Builder
Create, debug, and optimize GitLab CI/CD pipelines.

## Custom Agents

### Creation
1. Automate > Agents > New agent (or AI Catalog > Agents > New agent)
2. Set display name, description
3. Choose visibility: Private (project members only) or Public (instance-wide)
4. Write system prompt defining behavior and expertise
5. Select available tools from toolset
6. Enable in group, then in projects

### Visibility
- **Public**: Viewable by anyone, enable in any project
- **Private**: Project members (Guest+) and group owners only. Cannot enable in other projects.
- Cannot make public agent private if currently enabled elsewhere.

### System Prompt Best Practices
- Be specific about role, responsibilities, and constraints
- Include examples of expected output format
- Keep focused on one primary task
- Define clear quality standards

## Agent Tools

### Web UI and IDE
| Tool | Description |
|------|-------------|
| `create_commit` | Create commit with multiple file actions |
| `create_epic` | Create epics in a group |
| `create_issue` | Create issues in a project |
| `create_issue_note` | Add notes to an issue |
| `create_merge_request` | Create merge requests |
| `create_merge_request_note` | Add notes to a merge request |
| `create_work_item` | Create work items |
| `create_work_item_note` | Add note to work item |
| `get_issue` | Get issue details |
| `get_merge_request` | Get MR details |
| `get_repository_file` | Get file contents from repo |
| `get_pipeline_errors` | Get failed job logs from latest pipeline |
| `get_pipeline_failing_jobs` | Get failed job IDs |
| `get_job_logs` | Get job trace |
| `get_vulnerability_details` | Get vulnerability info |
| `list_repository_tree` | List files/dirs in repo |
| `list_issues` | List project issues |
| `list_merge_request_diffs` | List changed files in MR |
| `list_vulnerabilities` | List project vulnerabilities |
| `list_work_items` | List work items |
| `gitlab_blob_search` | Search file contents |
| `gitlab_commit_search` | Search commits |
| `gitlab_issue_search` | Search issues |
| `gitlab_merge_request_search` | Search MRs |
| `gitlab_documentation_search` | Search GitLab docs |
| `gitlab_api_get` | Read-only GET to any REST API |
| `gitlab_graphql` | Read-only GraphQL queries |
| `run_glql_query` | Execute GLQL queries |
| `run_tests` | Execute test commands |
| `ci_linter` | Validate CI/CD YAML |
| `confirm_vulnerability` | Set vulnerability to CONFIRMED |
| `dismiss_vulnerability` | Dismiss vulnerability |
| `update_issue` | Update issue |
| `update_merge_request` | Update MR |
| `update_work_item` | Update work item |

### IDE Only
| Tool | Description |
|------|-------------|
| `create_file_with_contents` | Create and write file |
| `edit_file` | Edit existing files |
| `find_files` | Recursively find files |
| `grep` | Search text patterns (respects .gitignore) |
| `list_dir` | List directory files |
| `mkdir` | Create directory |
| `read_file` / `read_files` | Read file contents |
| `run_command` | Run bash commands (no git) |
| `run_git_command` | Run git commands |

## External Agents

Async execution on GitLab platform compute. Triggered by mentions/assignments in issues/MRs.

### GitLab-Managed Agents (GitLab.com)
- **Claude Code Agent** -- GitLab-managed credentials, no config needed
- **Codex Agent** -- GitLab-managed credentials, no config needed
- **Amazon Q Developer Agent** -- Requires own AWS credentials
- **Develop with Gemini Agent** -- Requires own Google credentials

### Supported Models (GitLab-managed credentials)
Anthropic: claude-3-haiku-20240307, claude-haiku-4-5-20251001, claude-sonnet-4-20250514, claude-sonnet-4-5-20250929
OpenAI: gpt-5, gpt-5-codex

### External Agent Config (Claude Code)
```yaml
injectGatewayToken: true
image: node:22-slim
commands:
  - npm install -g @anthropic-ai/claude-code
  - # ... setup glab CLI, git config ...
  - export ANTHROPIC_AUTH_TOKEN=$AI_FLOW_AI_GATEWAY_TOKEN
  - export ANTHROPIC_CUSTOM_HEADERS=$AI_FLOW_AI_GATEWAY_HEADERS
  - export ANTHROPIC_BASE_URL="https://cloud.gitlab.com/ai/v1/proxy/anthropic"
  - |
    claude --allowedTools="Bash(glab:*),Bash(git:*)" --permission-mode acceptEdits -p "
    Context: $AI_FLOW_CONTEXT
    Task: $AI_FLOW_INPUT
    Event: $AI_FLOW_EVENT
    ..."
variables:
  - ADDITIONAL_INSTRUCTIONS
```

### Service Account
- Auto-created as `ai-<agent>-<group>` when enabled via AI Catalog
- Requires: `write_repository`, `api`, `ai_features` scopes
- Added to project with Developer role
- Composite identity: triggering user + service account memberships

### CI/CD Variables for External Agents
| Variable | Description |
|----------|-------------|
| `GITLAB_TOKEN_<integration>` | Service account PAT |
| `GITLAB_HOST` | Instance hostname |
| `AI_FLOW_CONTEXT` | JSON context (MR diffs, issue descriptions, comments) |
| `AI_FLOW_INPUT` | User prompt/comment text |
| `AI_FLOW_EVENT` | Trigger event type |
| `AI_FLOW_AI_GATEWAY_TOKEN` | AI Gateway auth token |
| `AI_FLOW_AI_GATEWAY_HEADERS` | Formatted API headers |

### Branch Rules
External agents push to branches matching `^duo/(fix|feature|refactor|docs/).*`. Create branch rules to allow this.
