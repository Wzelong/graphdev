# GraphDev PR Agent -- GitLab AI Hackathon

## What This Is

A hackathon project that builds a **graph-aware PR agent** for vibe coding teams. The agent understands codebase architecture (not just diffs) and takes real actions on merge requests.

One-liner: We turn a codebase into a semantic graph, then power an agent that understands the true impact of PRs and acts on it automatically.

## Project Structure

```
.
├── pulse/              # Sample target codebase (Next.js app)
├── graphdev/           # Semantic graph engine
│   ├── backend/        # FastAPI + tree-sitter + OpenAI embeddings
│   └── frontend/       # Next.js + @xyflow/react graph visualization
├── agents/             # GitLab agent YAML configs
├── flows/              # GitLab flow YAML configs
├── ref/                # GDAP reference documentation
├── .claude/skills/     # Claude Code skills (gdap, reactflow, openai-sdk)
└── hackathon-context.md
```

## How the Parts Connect

```
pulse/ (target repo)
   │
   │  MR created
   ▼
GitLab Trigger (assign_reviewer or mention)
   │
   ▼
External Agent (Claude Code, runs in container)
   │
   ├──► glab CLI: extracts MR diff, changed files
   │
   ├──► GraphDev Backend API: POST /api/repos/{id}/analyze-mr
   │       │
   │       ├── tree-sitter parser: parses changed files into CodeUnits
   │       ├── edge extractor: maps call/render/http dependencies
   │       ├── graph lookup: finds impacted neighbors via edges
   │       ├── cluster scoring: computes subsystem-level impact
   │       │
   │       └──► returns ImpactReport (structured JSON)
   │
   ├──► Claude reasons over ImpactReport + MR context
   │
   └──► Takes actions via glab:
           - posts structured impact comment on MR
           - assigns reviewers by affected subsystem
           - adds semantic labels (risk level, subsystems)
           - creates linked issue if high-risk
           - includes link to graph visualization

GraphDev Frontend (@xyflow/react)
   │
   └──► Shows interactive graph with MR impact highlighted
           - red nodes = directly changed
           - yellow nodes = ripple-impacted
           - dimmed nodes = unaffected
```

## GraphDev Backend

**What exists (functional)**:
- TypeScript parser via tree-sitter (functions, components, hooks, API handlers)
- Import resolution with tsconfig path alias support
- Runtime detection (client/server/shared)
- Edge extraction (calls, http_calls, renders)
- Route matching (fetch URLs to Next.js API handlers)
- LLM description generation (batched, async, OpenAI)
- Embedding generation (text-embedding-3-small, 768d)
- SQLite database models (Repo, Snapshot, CodeUnit, GraphEdge, EmbeddingRecord, FeatureCluster)
- Pre-computed data for pulse repo (vectors, descriptions)

**What needs building**:
- API endpoints (ingest, analyze-mr, graph data serving)
- Clustering algorithm (k-means on embeddings)
- Layout computation (force-directed or dagre)
- MR impact analysis logic (diff against graph, walk edges, score clusters)

## GraphDev Frontend

**What exists**: Next.js shell with header, theme toggle, design system
**What needs building**: ReactFlow graph page with impact overlay, API integration

## Agent Layer

Two agents serve different purposes:

**External Agent** (automated, triggered by MR events):
- Claude Code running in GitLab runner container
- Calls GraphDev API for structural analysis
- Takes actions via glab CLI
- Config: `injectGatewayToken: true` with GitLab AI Gateway proxy (qualifies for Anthropic prize track)

**Custom Agent** (interactive, used in Duo Chat):
- "GraphDev Explorer" for querying codebase architecture
- Uses standard GDAP tools (read_file, grep, gitlab_blob_search)
- Lets users ask "what connects to auth?" or "what breaks if I change task schema?"

## Hackathon Requirements

- At least one custom **public** agent or **public** flow
- Must react to triggers and take action (not chat-only)
- Tell a story: pain (blind reviews in vibe-coded repos) → solution (graph-aware agent) → outcome (instant structural understanding)
- Demo video (3 min max)
- Project must be public with open source license

## Code Style

- State of the art, simple, concise, minimal comments
- Descriptive, clean naming for variables and functions
- No emoji anywhere
- UI: minimalism with shadcn/ui + Tailwind CSS
- Backend: FastAPI + SQLModel + Pydantic
- Frontend: Next.js + TypeScript + @xyflow/react
