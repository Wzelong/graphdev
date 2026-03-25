# GraphDev: Graph-Aware PR Agent

Turn your codebase into a semantic graph. GraphDev understands architecture -- not just diffs -- so every PR gets instant structural impact analysis across subsystems.

## Quick Links

| | Link |
|---|---|
| Graph Visualization | [graphdev-demo.fly.dev](https://graphdev-demo.fly.dev) |
| Demo MR (with impact analysis) | [MR !3](https://gitlab.com/gitlab-ai-hackathon/participants/35368827/-/merge_requests/3) |
| Duo Chat Agent | "GraphDev Explorer" in IDE Duo Chat |
| Flow (auto-trigger) | "GraphDev PR Analyzer" in AI Catalog |

## The Problem

Vibe coding teams ship fast, but nobody fully understands what they built. When a PR lands, reviewers see changed lines -- not that modifying `TaskForm` ripples through `TaskBoard` into `Dashboard` across three subsystems. Blind reviews lead to missed integrations and architectural drift.

## The Solution

GraphDev parses your codebase into a semantic graph of code units (functions, components, hooks, API handlers) connected by dependency edges (calls, renders, http_calls). When a PR is opened, the agent diffs it against the graph, walks dependency chains, scores subsystem impact, and posts a structured review with a link to an interactive visualization.

```
PR opened
  |
  v
Flow triggers --> reads MR diff --> posts impact analysis comment
  |
  v
Developer opens Duo Chat --> GraphDev Explorer agent
  |
  v
Agent calls GraphDev API
  |
  +-- tree-sitter parser: extracts code units + edges
  +-- BFS ripple analysis: finds indirectly affected code
  +-- cluster scoring: measures subsystem-level impact
  +-- risk assessment: critical / high / medium / low
  |
  v
Impact report + interactive graph visualization URL
  |
  v
Agent suggests fixes --> developer approves --> agent commits
  |
  v
Agent syncs graph --> updated visualization
```

## How It Works

- **Parse**: tree-sitter extracts functions, components, hooks, API handlers from TypeScript/Next.js. Import resolution maps dependency edges (calls, renders, http_calls via route matching).
- **Enrich**: LLM generates business-language descriptions. Embeddings (text-embedding-3-small, 768d) enable semantic search. HDBSCAN clusters units into feature subsystems. UMAP computes 2D/3D layout.
- **Analyze MR**: Diffs source vs target branch. BFS ripple analysis (depth 2, skips hub nodes). Scores cluster-level impact. Classifies risk level.
- **Agent (Duo Chat)**: Calls GraphDev API via `run_command`. Returns structured impact report with visualization URL. Can edit files and commit fixes.
- **Flow (auto-trigger)**: Fires on MR reviewer assignment. Reads diff with GitLab tools. Posts structured impact comment.

## Try It

### Option A: See existing results

1. Open [MR !3](https://gitlab.com/gitlab-ai-hackathon/participants/35368827/-/merge_requests/3) -- the flow already posted an impact analysis comment
2. Click the graph visualization link in the comment
3. In your IDE with GitLab extension: open Duo Chat, select "GraphDev Explorer", ask:
   ```
   Analyze the MR for feature/task-due-reminders against main
   ```

### Option B: Reproduce from scratch

```bash
# 1. Reset
curl -X DELETE https://graphdev-demo.fly.dev/api/admin/reset \
  -H "X-API-Key: graphdev-hackathon-2026"

# 2. Create repo
curl -X POST https://graphdev-demo.fly.dev/api/repos \
  -H "X-API-Key: graphdev-hackathon-2026" \
  -H "Content-Type: application/json" \
  -d '{"name":"pulse","url":"https://gitlab.com/gitlab-ai-hackathon/participants/35368827.git","source_root":"pulse"}'
# Save the "id" from the response

# 3. Sync (ingest + enrich, takes ~2-3 min)
curl -X POST https://graphdev-demo.fly.dev/api/repos/{ID}/sync \
  -H "X-API-Key: graphdev-hackathon-2026"

# 4. Analyze MR
curl -X POST https://graphdev-demo.fly.dev/api/repos/analyze-by-url \
  -H "X-API-Key: graphdev-hackathon-2026" \
  -H "Content-Type: application/json" \
  -d '{"repo_url":"https://gitlab.com/gitlab-ai-hackathon/participants/35368827.git","source_root":"pulse","source_branch":"feature/task-due-reminders","target_branch":"main"}'

# 5. Open the "url" from the response in your browser
```

API Key: `graphdev-hackathon-2026`

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | FastAPI, SQLModel, SQLite, tree-sitter |
| LLM | OpenAI GPT (descriptions), text-embedding-3-small (768d vectors) |
| ML | HDBSCAN (clustering), UMAP (dimensionality reduction), scikit-learn |
| Frontend | Next.js 16, React 19, Three.js (3D graph), Tailwind CSS, shadcn/ui |
| Agent Platform | GitLab Duo Agent Platform -- custom agent + custom flow |
| AI Gateway | Anthropic Claude via GitLab AI Gateway (`injectGatewayToken`) |
| Deployment | Fly.io (backend + frontend in single container) |

## Project Structure

```
.
├── agents/agent.yml              # Custom agent: GraphDev Explorer (Duo Chat)
├── flows/flow.yml                # Custom flow: GraphDev PR Analyzer (auto-trigger)
├── .gitlab/duo/flows/            # External agent config (Claude Code + AI Gateway)
├── graphdev/
│   ├── backend/                  # FastAPI + tree-sitter + OpenAI + SQLite
│   │   ├── app/api/routes/       # API endpoints (repos, analysis, graph, chat)
│   │   ├── app/services/parser/  # tree-sitter extraction pipeline
│   │   ├── app/services/enrichment/  # descriptions, clustering, layout
│   │   └── app/services/analysis/    # MR impact analysis
│   ├── frontend/                 # Next.js + Three.js graph visualization
│   ├── Dockerfile
│   └── fly.toml
└── pulse/                        # Target codebase (Next.js project management app)
    └── src/features/             # 10 feature domains: tasks, notifications, dashboard...
```

## Cost Transparency

From production run (34 snapshots, ~232 code units):

| Operation | Duration | LLM Tokens | Embedding Tokens | Est. Cost |
|-----------|----------|-----------|-----------------|-----------|
| Full sync (ingest + enrich) | ~150s | ~85k | ~11k | ~$0.23 |
| MR analysis | ~7s | ~13k | ~2k | ~$0.03 |

Models: gpt-5.4-mini (descriptions), text-embedding-3-small (embeddings)

## Prize Tracks

- **Anthropic**: External agent uses `injectGatewayToken` to run Claude through GitLab AI Gateway (`.gitlab/duo/flows/graphdev.yaml`)
- **Main**: Public agent (GraphDev Explorer) + public flow (GraphDev PR Analyzer) in AI Catalog
- **Most Technically Impressive**: tree-sitter parsing, HDBSCAN clustering, UMAP layout, BFS ripple analysis
- **Most Impactful**: Solves blind reviews in vibe-coded repos

## License

MIT
