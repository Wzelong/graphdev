# Plan

## Phase 1: GraphDev Backend API (Completed)

1. **API endpoints** -- REST routes for repo registration, ingestion trigger, MR analysis, and graph data serving
2. **Clustering** -- K-means on existing embeddings to group CodeUnits into subsystems
3. **Layout** -- 2D position computation for graph visualization (force-directed or dagre)
4. **MR analysis engine** -- Incremental parse of changed files, diff against current graph, edge-walk for ripple impact, cluster-level scoring, output ImpactReport JSON

## Phase 2: GraphDev Frontend

5. **Graph page** -- ReactFlow visualization of nodes (CodeUnits) and edges, colored by cluster, sized by connectivity
6. **MR impact overlay** -- Highlight changed/ripple/unaffected nodes, side panel with ImpactReport summary
7. **API integration** -- Fetch graph data and impact data from backend endpoints

## Phase 3: Agent Layer

8. **External agent YAML** -- Claude Code config with `injectGatewayToken`, glab setup, GraphDev API call, structured impact comment posting, reviewer assignment, label addition
9. **Custom agent YAML** -- "GraphDev Explorer" for interactive Duo Chat queries about codebase architecture
10. **Trigger setup** -- Configure assign_reviewer and mention triggers in GitLab project

## Phase 4: Integration and Demo

11. **Deploy** -- GraphDev backend + frontend accessible from GitLab runner and public web
12. **Demo scenario** -- Prepare a targeted PR in pulse that looks small but has cross-subsystem ripple impact
13. **Demo video** -- 3-min story: problem, graph visualization, agent in action, before/after
14. **Submission** -- Public project, open source license, text description, video link on Devpost
