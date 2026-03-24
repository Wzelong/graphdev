from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from app.core.database import get_session
from app.models import (
    ClusterMember,
    CodeUnit,
    FeatureCluster,
    GraphEdge,
    ProjectGraphSnapshot,
    Repo,
)
from app.schemas.api import (
    CodeUnitOut,
    GraphEdgeOut,
    GraphOut,
    SnapshotSummary,
)

router = APIRouter(prefix="/api/repos/{repo_id}", tags=["graph"])


def _get_latest_snapshot(
    repo_id: str, session: Session
) -> ProjectGraphSnapshot:
    snap = session.exec(
        select(ProjectGraphSnapshot)
        .where(ProjectGraphSnapshot.repo_id == repo_id)
        .order_by(ProjectGraphSnapshot.created_at.desc())
    ).first()
    if not snap:
        raise HTTPException(404, "No snapshots found")
    return snap


def _cluster_map(snapshot_id: str, session: Session) -> dict[str, str]:
    clusters = session.exec(
        select(FeatureCluster).where(FeatureCluster.snapshot_id == snapshot_id)
    ).all()
    if not clusters:
        return {}
    result: dict[str, str] = {}
    for cluster in clusters:
        members = session.exec(
            select(ClusterMember).where(ClusterMember.cluster_id == cluster.id)
        ).all()
        for m in members:
            result[m.code_unit_id] = cluster.label
    return result


@router.get("/snapshots", response_model=list[SnapshotSummary])
def list_snapshots(repo_id: str, session: Session = Depends(get_session)):
    repo = session.get(Repo, repo_id)
    if not repo:
        raise HTTPException(404, "Repo not found")
    snaps = session.exec(
        select(ProjectGraphSnapshot)
        .where(ProjectGraphSnapshot.repo_id == repo_id)
        .order_by(ProjectGraphSnapshot.created_at.asc())
    ).all()
    return [
        SnapshotSummary(
            id=s.id,
            commit_sha=s.commit_sha,
            branch_name=s.branch_name,
            created_at=s.created_at.isoformat(),
        )
        for s in snaps
    ]


@router.get("/graph", response_model=GraphOut)
def get_graph(
    repo_id: str,
    snapshot_id: str | None = None,
    session: Session = Depends(get_session),
):
    if snapshot_id:
        snap = session.get(ProjectGraphSnapshot, snapshot_id)
        if not snap or snap.repo_id != repo_id:
            raise HTTPException(404, "Snapshot not found")
    else:
        snap = _get_latest_snapshot(repo_id, session)

    units = session.exec(
        select(CodeUnit).where(CodeUnit.snapshot_id == snap.id)
    ).all()
    edges = session.exec(
        select(GraphEdge).where(GraphEdge.snapshot_id == snap.id)
    ).all()

    cluster_labels = _cluster_map(snap.id, session)

    nodes = [
        CodeUnitOut(
            id=u.id,
            qualname=u.qualname,
            symbol_name=u.symbol_name,
            file_path=u.file_path,
            kind=u.kind,
            runtime=u.runtime,
            start_line=u.start_line,
            end_line=u.end_line,
            llm_description=u.llm_description,
            cluster_label=cluster_labels.get(u.id),
            x=u.x,
            y=u.y,
        )
        for u in units
    ]

    edge_list = [
        GraphEdgeOut(
            source=e.source_unit_id,
            target=e.target_unit_id,
            edge_type=e.edge_type,
        )
        for e in edges
    ]

    return GraphOut(
        snapshot_id=snap.id,
        commit_sha=snap.commit_sha,
        nodes=nodes,
        edges=edge_list,
    )
