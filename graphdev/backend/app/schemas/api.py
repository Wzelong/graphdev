from __future__ import annotations

from pydantic import BaseModel

from app.schemas.common import EdgeType


class RepoCreate(BaseModel):
    name: str
    url: str


class RepoOut(BaseModel):
    id: str
    name: str
    remote_url: str | None


class SnapshotSummary(BaseModel):
    id: str
    commit_sha: str
    branch_name: str | None
    created_at: str


class IngestResult(BaseModel):
    snapshots_created: int
    latest_snapshot_id: str | None


class CodeUnitOut(BaseModel):
    id: str
    qualname: str
    symbol_name: str
    file_path: str
    kind: str
    runtime: str
    start_line: int
    end_line: int
    llm_description: str | None
    cluster_label: str | None = None
    x: float = 0.0
    y: float = 0.0


class GraphEdgeOut(BaseModel):
    source: str
    target: str
    edge_type: EdgeType


class GraphOut(BaseModel):
    snapshot_id: str
    commit_sha: str
    nodes: list[CodeUnitOut]
    edges: list[GraphEdgeOut]


class ChangedFile(BaseModel):
    path: str
    content: str | None = None
    status: str  # added | modified | deleted


class AnalyzeMRRequest(BaseModel):
    mr_iid: int | None = None
    changed_files: list[ChangedFile]


class ChangedUnit(BaseModel):
    qualname: str
    symbol_name: str
    file_path: str
    kind: str
    cluster_label: str | None
    change_type: str
    llm_description: str | None


class ImpactedUnit(BaseModel):
    qualname: str
    symbol_name: str
    file_path: str
    kind: str
    cluster_label: str | None
    edge_type: str
    distance: int
    llm_description: str | None


class ClusterImpact(BaseModel):
    cluster: str
    impact_score: float
    changed_count: int
    ripple_count: int
    total_count: int


class GraphDiffOut(BaseModel):
    added_nodes: list[str]
    removed_nodes: list[str]
    modified_nodes: list[str]
    added_edges: list[GraphEdgeOut]
    removed_edges: list[GraphEdgeOut]


class OverlayNode(BaseModel):
    id: str
    qualname: str
    symbol_name: str
    file_path: str
    kind: str
    runtime: str
    x: float = 0.0
    y: float = 0.0
    llm_description: str | None = None
    cluster_label: str | None = None
    impact_status: str  # changed | added | deleted | ripple | unaffected


class OverlayGraph(BaseModel):
    nodes: list[OverlayNode]
    edges: list[GraphEdgeOut]


class ImpactReport(BaseModel):
    mr_iid: int | None = None
    risk_level: str
    changed_units: list[ChangedUnit]
    impacted_units: list[ImpactedUnit]
    cluster_impact: list[ClusterImpact]
    suggested_labels: list[str]
    graph_diff: GraphDiffOut
    overlay_graph: OverlayGraph | None = None
