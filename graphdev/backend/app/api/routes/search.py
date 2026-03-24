from __future__ import annotations

import json
import logging
from collections import defaultdict

import numpy as np
from fastapi import APIRouter, Depends, HTTPException
from openai import AsyncOpenAI
from sqlmodel import Session, select

from app.core.config import DATA_DIR, OPENAI_API_KEY
from app.core.database import get_session
from app.models import CodeUnit, GraphEdge, ProjectGraphSnapshot, Repo
from app.schemas.api import (
    SearchNeighbor,
    SearchRequest,
    SearchResponse,
    SearchResult,
    TraverseEdge,
    TraverseNode,
    TraverseRequest,
    TraverseResponse,
)

logger = logging.getLogger("graphdev.search")

router = APIRouter(prefix="/api/repos/{repo_id}", tags=["search"])


def _get_snapshot(repo_id: str, snapshot_id: str | None, session: Session) -> ProjectGraphSnapshot:
    if snapshot_id:
        snap = session.get(ProjectGraphSnapshot, snapshot_id)
        if not snap or snap.repo_id != repo_id:
            raise HTTPException(404, "Snapshot not found")
        return snap
    snap = session.exec(
        select(ProjectGraphSnapshot)
        .where(ProjectGraphSnapshot.repo_id == repo_id)
        .order_by(ProjectGraphSnapshot.created_at.desc())
    ).first()
    if not snap:
        raise HTTPException(400, "No snapshots found")
    return snap


@router.post("/search", response_model=SearchResponse)
async def search_nodes(
    repo_id: str,
    body: SearchRequest,
    session: Session = Depends(get_session),
):
    repo = session.get(Repo, repo_id)
    if not repo:
        raise HTTPException(404, "Repo not found")

    snap = _get_snapshot(repo_id, body.snapshot_id, session)

    vectors_path = DATA_DIR / f"vectors_{repo_id}.npy"
    index_path = DATA_DIR / f"vectors_{repo_id}_index.json"
    if not vectors_path.exists() or not index_path.exists():
        raise HTTPException(400, "Embeddings not generated yet")

    matrix = np.load(str(vectors_path))
    with open(index_path) as f:
        hash_to_idx: dict[str, int] = json.load(f)

    client = AsyncOpenAI(api_key=OPENAI_API_KEY)
    resp = await client.embeddings.create(
        input=[body.query],
        model="text-embedding-3-small",
        dimensions=768,
    )
    query_vec = np.array(resp.data[0].embedding)

    units = session.exec(
        select(CodeUnit).where(CodeUnit.snapshot_id == snap.id)
    ).all()
    unit_by_id: dict[str, CodeUnit] = {u.id: u for u in units}
    hash_to_units: dict[str, list[CodeUnit]] = defaultdict(list)
    for u in units:
        hash_to_units[u.code_hash].append(u)

    snapshot_hashes = set(hash_to_units.keys())
    snapshot_indices = [hash_to_idx[h] for h in snapshot_hashes if h in hash_to_idx]
    if not snapshot_indices:
        return SearchResponse(results=[])

    norms = np.linalg.norm(matrix, axis=1)
    query_norm = np.linalg.norm(query_vec)
    similarities = (matrix @ query_vec) / (norms * query_norm + 1e-10)

    mask = np.full(len(similarities), -np.inf)
    for idx in snapshot_indices:
        mask[idx] = similarities[idx]

    top_indices = np.argsort(mask)[::-1][: body.top_k]
    idx_to_hash = {v: k for k, v in hash_to_idx.items()}

    matched_units: list[tuple[CodeUnit, float]] = []
    for i in top_indices:
        idx = int(i)
        if mask[idx] == -np.inf:
            break
        ch = idx_to_hash.get(idx)
        if not ch:
            continue
        for u in hash_to_units.get(ch, []):
            matched_units.append((u, float(similarities[idx])))
            break

    edges = session.exec(
        select(GraphEdge).where(GraphEdge.snapshot_id == snap.id)
    ).all()
    adj_out: dict[str, list[GraphEdge]] = defaultdict(list)
    adj_in: dict[str, list[GraphEdge]] = defaultdict(list)
    for e in edges:
        adj_out[e.source_unit_id].append(e)
        adj_in[e.target_unit_id].append(e)

    results: list[SearchResult] = []
    for unit, sim in matched_units:
        neighbors: list[SearchNeighbor] = []
        for e in adj_out.get(unit.id, []):
            t = unit_by_id.get(e.target_unit_id)
            if t:
                neighbors.append(SearchNeighbor(
                    id=t.id, qualname=t.qualname, symbol_name=t.symbol_name,
                    kind=t.kind, llm_description=t.llm_description,
                    edge_type=e.edge_type, direction="outgoing",
                ))
        for e in adj_in.get(unit.id, []):
            s = unit_by_id.get(e.source_unit_id)
            if s:
                neighbors.append(SearchNeighbor(
                    id=s.id, qualname=s.qualname, symbol_name=s.symbol_name,
                    kind=s.kind, llm_description=s.llm_description,
                    edge_type=e.edge_type, direction="incoming",
                ))

        results.append(SearchResult(
            id=unit.id, qualname=unit.qualname, symbol_name=unit.symbol_name,
            file_path=unit.file_path, kind=unit.kind,
            llm_description=unit.llm_description, similarity=round(sim, 4),
            neighbors=neighbors,
        ))

    logger.info(f"search query='{body.query}' top_k={body.top_k} results={len(results)}")
    return SearchResponse(results=results)


@router.post("/traverse", response_model=TraverseResponse)
def traverse_graph(
    repo_id: str,
    body: TraverseRequest,
    session: Session = Depends(get_session),
):
    repo = session.get(Repo, repo_id)
    if not repo:
        raise HTTPException(404, "Repo not found")

    snap = _get_snapshot(repo_id, body.snapshot_id, session)
    max_depth = min(body.max_depth, 5)
    max_nodes = min(body.max_nodes, 50)

    units = session.exec(
        select(CodeUnit).where(CodeUnit.snapshot_id == snap.id)
    ).all()
    unit_by_id: dict[str, CodeUnit] = {u.id: u for u in units}

    edges = session.exec(
        select(GraphEdge).where(GraphEdge.snapshot_id == snap.id)
    ).all()

    adj: dict[str, list[tuple[str, GraphEdge]]] = defaultdict(list)
    for e in edges:
        if body.mode == "expand":
            if body.direction in ("outgoing", "both"):
                adj[e.source_unit_id].append((e.target_unit_id, e))
            if body.direction in ("incoming", "both"):
                adj[e.target_unit_id].append((e.source_unit_id, e))
        else:
            adj[e.source_unit_id].append((e.target_unit_id, e))
            adj[e.target_unit_id].append((e.source_unit_id, e))

    seed_set = set(body.seed_ids)
    visited: dict[str, int] = {}
    collected_edges: set[str] = set()
    parent: dict[str, str | None] = {}

    if body.mode == "connect":
        origin: dict[str, str] = {}
        frontier: list[tuple[str, int, str]] = []
        for sid in body.seed_ids:
            if sid in unit_by_id:
                visited[sid] = 0
                origin[sid] = sid
                frontier.append((sid, 0, sid))

        bridge_nodes: set[str] = set()
        while frontier and len(visited) < max_nodes:
            next_frontier: list[tuple[str, int, str]] = []
            for node_id, depth, orig in frontier:
                if depth >= max_depth:
                    continue
                for neighbor_id, edge in adj.get(node_id, []):
                    if neighbor_id in visited:
                        if origin.get(neighbor_id) != orig:
                            bridge_nodes.add(neighbor_id)
                            bridge_nodes.add(node_id)
                            collected_edges.add(edge.id)
                        continue
                    if len(visited) >= max_nodes:
                        break
                    visited[neighbor_id] = depth + 1
                    origin[neighbor_id] = orig
                    parent[neighbor_id] = node_id
                    collected_edges.add(edge.id)
                    next_frontier.append((neighbor_id, depth + 1, orig))
            frontier = next_frontier

        result_ids = set(seed_set)
        for bid in bridge_nodes:
            cur: str | None = bid
            while cur and cur not in seed_set:
                result_ids.add(cur)
                cur = parent.get(cur)
            if cur:
                result_ids.add(cur)
        result_ids.update(seed_set & set(unit_by_id.keys()))

    else:
        frontier_list: list[tuple[str, int]] = []
        for sid in body.seed_ids:
            if sid in unit_by_id:
                visited[sid] = 0
                frontier_list.append((sid, 0))

        while frontier_list and len(visited) < max_nodes:
            next_list: list[tuple[str, int]] = []
            for node_id, depth in frontier_list:
                if depth >= max_depth:
                    continue
                for neighbor_id, edge in adj.get(node_id, []):
                    if neighbor_id in visited:
                        continue
                    if len(visited) >= max_nodes:
                        break
                    visited[neighbor_id] = depth + 1
                    collected_edges.add(edge.id)
                    next_list.append((neighbor_id, depth + 1))
            frontier_list = next_list

        result_ids = set(visited.keys())

    edge_by_id = {e.id: e for e in edges}
    result_edges: list[TraverseEdge] = []
    for e in edges:
        if e.source_unit_id in result_ids and e.target_unit_id in result_ids:
            s = unit_by_id.get(e.source_unit_id)
            t = unit_by_id.get(e.target_unit_id)
            if s and t:
                result_edges.append(TraverseEdge(
                    source_id=s.id, target_id=t.id,
                    source_qualname=s.qualname, target_qualname=t.qualname,
                    edge_type=e.edge_type,
                ))

    result_nodes: list[TraverseNode] = []
    for uid in result_ids:
        u = unit_by_id.get(uid)
        if u:
            result_nodes.append(TraverseNode(
                id=u.id, qualname=u.qualname, symbol_name=u.symbol_name,
                file_path=u.file_path, kind=u.kind,
                llm_description=u.llm_description,
                is_seed=u.id in seed_set,
            ))

    logger.info(f"traverse mode={body.mode} seeds={len(body.seed_ids)} nodes={len(result_nodes)} edges={len(result_edges)}")
    return TraverseResponse(nodes=result_nodes, edges=result_edges)
