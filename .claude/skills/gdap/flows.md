# Flows Reference

## Foundational Flows

### Software Development Flow
- **Where**: IDE (VS Code, JetBrains, Visual Studio) Flows tab
- **Purpose**: Feature implementation, complex refactoring, multi-file changes
- **Languages**: CSS, Go, HTML, Java, JavaScript, Markdown, Python, Ruby, TypeScript
- **API Access**: Projects, Search, CI Pipelines/Jobs, MRs, Epics, Issues, Notes

### Developer Flow
- **Where**: GitLab UI, "Generate MR with Duo" button on issues
- **Purpose**: Convert issues to merge requests with code changes
- **Output**: Branch, commits, MR with description

### Fix CI/CD Pipeline Flow
- **Where**: GitLab UI, failed pipeline interface
- **Purpose**: Diagnose and fix failed pipelines
- **Analyzes**: Job logs, CI config, repo contents, scripts

### Convert to GitLab CI/CD Flow
- **Where**: GitLab UI, "Convert" button on Jenkinsfile
- **Purpose**: Jenkins to GitLab CI/CD migration

### Code Review Flow
- **Where**: GitLab UI, assign as reviewer on MR
- **Purpose**: Agentic AI code review
- **Supports**: Custom review instructions via `.gitlab/duo/mr-review-instructions.yaml`

### Agentic SAST Vulnerability Resolution (Ultimate)
- Auto-generates MR fixes for SAST vulnerabilities
- Multi-shot reasoning approach

### SAST False Positive Detection (Ultimate)
- Auto-analyzes critical/high severity SAST findings
- Provides confidence scores for false positive identification

### Secret False Positive Detection (Ultimate)
- Analyzes secret detection findings
- Filters false positives

## Custom Flows

### Restrictions (vs. full v1 spec)
- Only `ambient` environment (no `chat` or `chat-partial`)
- No `model` field in prompts (inherited from group/instance)
- No `response_schema_id` or `response_schema_version` in AgentComponent
- No `ui_role_as` in OneOffComponent
- No `stop` param in prompts
- No `name`, `description`, `product_group` top-level fields

### Trigger Methods
1. **Mention**: `@flow-name Generate API docs for this feature`
2. **Assign**: `/assign @flow-name` or via UI
3. **Assign Reviewer**: `/assign_reviewer @flow-name` or via UI

### Visibility
- **Public**: Instance-wide visibility, enable in any project
- **Private**: Managing project members only (Guest+), cannot enable elsewhere

### Service Accounts
- Auto-created as `ai-<flow>-<group>`
- Composite identity authentication (triggering user + service account)
- Auto-added to projects when flow enabled

## Flow Execution Configuration

### Agent Platform Variables
| Variable | Description |
|----------|-------------|
| `DUO_WORKFLOW_GIT_HTTP_BASE_URL` | Instance base URL |
| `DUO_WORKFLOW_PROJECT_ID` | Project ID |
| `DUO_WORKFLOW_NAMESPACE_ID` | Namespace ID |
| `DUO_WORKFLOW_GOAL` | Issue URL triggering flow |
| `DUO_WORKFLOW_DEFINITION` | Flow identifier (e.g., "developer/v1") |
| `DUO_WORKFLOW_SERVICE_REALM` | "saas" or "self-managed" |
| `DUO_WORKFLOW_GIT_HTTP_USER` | Always "oauth" |
| `DUO_WORKFLOW_GIT_HTTP_PASSWORD` | OAuth token |
| `DUO_WORKFLOW_GIT_USER_NAME` | Triggering user name |
| `DUO_WORKFLOW_GIT_USER_EMAIL` | Triggering user email |
| `DUO_WORKFLOW_GIT_AUTHOR_EMAIL` | Service account email |
| `DUO_WORKFLOW_GIT_AUTHOR_USER_NAME` | Service account name |
| `GITLAB_BASE_URL` | Instance URL |
| `GITLAB_PROJECT_PATH` | Full project path with namespace |
| `GITLAB_TOKEN` | OAuth token for API access |
| `AGENT_PLATFORM_GITLAB_VERSION` | Running GitLab version |

### Available CI/CD Variables
| Variable | Description |
|----------|-------------|
| `CI_PROJECT_ID` / `CI_PROJECT_NAME` / `CI_PROJECT_PATH` | Project info |
| `CI_PROJECT_URL` / `CI_PROJECT_NAMESPACE` / `CI_PROJECT_VISIBILITY` | Project metadata |
| `CI_DEFAULT_BRANCH` | Default branch |
| `CI_JOB_ID` / `CI_JOB_URL` / `CI_JOB_TOKEN` | Job info |
| `CI_JOB_STATUS` / `CI_JOB_TIMEOUT` / `CI_JOB_STARTED_AT` | Job status |
| `CI_PIPELINE_ID` / `CI_PIPELINE_URL` | Pipeline info |
| `CI_REGISTRY_USER` / `CI_REGISTRY_PASSWORD` | Registry credentials |
| `CI_REPOSITORY_URL` | Repo URL |

### NOT Available in Flows
- `CI_REGISTRY`, `CI_REGISTRY_IMAGE`
- `CI_SERVER_URL`, `CI_SERVER_HOST`, `CI_API_V4_URL` (use `GITLAB_BASE_URL`)
- `CI_COMMIT_SHA`, `CI_COMMIT_BRANCH` (no commit context)
- `GITLAB_USER_LOGIN/EMAIL/NAME` (service account, not user)
- Custom CI/CD variables from Settings > CI/CD > Variables

### User Identity in Flows
- CI job token: composite identity (triggering user + service account)
- Git commits: committed by user, authored by service account
- User identity: `DUO_WORKFLOW_GIT_USER_EMAIL`, `DUO_WORKFLOW_GIT_USER_NAME`
- Service account: `DUO_WORKFLOW_GIT_AUTHOR_EMAIL`, `DUO_WORKFLOW_GIT_AUTHOR_USER_NAME`

## Triggers

### Event Types
| Type | When |
|------|------|
| Mention | Service account mentioned in issue/MR comment |
| Assign | Service account assigned to issue/MR |
| Assign Reviewer | Service account assigned as reviewer on MR |
| Pipeline Events | Pipeline state changes (created, started, succeeded, failed) |

### Management
- Create: Automate > Triggers > New flow trigger
- Configure: Select event types and service account
- Source: AI Catalog flow or configuration path (e.g., `.gitlab/duo/flows/claude.yaml`)

### Sessions
Every execution creates a session at Automate > Sessions.
- **Activity tab**: Step-by-step execution, actions, tools, results
- **Details tab**: Complete runner job logs
- **Statuses**: Created, Running, Finished, Failed, Input Required
