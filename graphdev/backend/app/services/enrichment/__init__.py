from __future__ import annotations

import json
import logging

import numpy as np
from sqlmodel import Session, select

from app.core.config import DATA_DIR
from app.models import CodeUnit, ProjectGraphSnapshot
from app.services.cost import persist_tracker, start_tracker
from app.services.embedding.worker import generate_embeddings
from app.services.enrichment.clustering import cluster_snapshot
from app.services.enrichment.descriptions import generate_all_descriptions
from app.services.enrichment.layout import compute_layout

logger = logging.getLogger("graphdev.enrich")


async def enrich_repo(repo_id: str, session: Session) -> dict:
    """Run the full enrichment pipeline for a repo.

    Steps:
        1. Generate LLM descriptions for all undescribed units (deduped by code_hash)
        2. Generate embeddings from descriptions (deduped by code_hash)
        3. Cluster the latest snapshot using HDBSCAN
        4. Compute UMAP layout for all snapshots (fit on latest, transform all)

    Returns:
        Summary dict with counts for each step.
    """
    tracker = start_tracker("enrich", repo_id)
    logger.info(f"starting enrichment for repo={repo_id}")

    desc_count = await generate_all_descriptions(repo_id, session)
    logger.info(f"descriptions: {desc_count} unique hashes described")

    vectors = await _generate_all_embeddings(repo_id, session)
    logger.info(f"embeddings: {len(vectors)} vectors generated")

    latest = session.exec(
        select(ProjectGraphSnapshot)
        .where(ProjectGraphSnapshot.repo_id == repo_id)
        .order_by(ProjectGraphSnapshot.created_at.desc())
    ).first()

    cluster_count = 0
    if latest and vectors:
        cluster_count = cluster_snapshot(latest.id, vectors, session)
    logger.info(f"clustering: {cluster_count} clusters found")

    layout_count = 0
    if vectors:
        layout_count = compute_layout(repo_id, vectors, session)
    logger.info(f"layout: {layout_count} units positioned")

    cost_record = persist_tracker(tracker, session)

    return {
        "descriptions": desc_count,
        "embeddings": len(vectors),
        "clusters": cluster_count,
        "layout_units_updated": layout_count,
        "cost_usd": cost_record.total_cost_usd,
        "duration_seconds": cost_record.duration_seconds,
        "tokens": {
            "llm_input": cost_record.llm_input_tokens,
            "llm_output": cost_record.llm_output_tokens,
            "embedding_input": cost_record.embedding_input_tokens,
        },
    }


async def _generate_all_embeddings(
    repo_id: str,
    session: Session,
) -> dict[str, list[float]]:
    """Generate embeddings for all described units, deduped by code_hash.

    Persists vectors to disk as numpy array + JSON index for reuse.

    Returns:
        {code_hash: vector} mapping.
    """
    all_units = session.exec(
        select(CodeUnit).where(CodeUnit.llm_description.isnot(None))
    ).all()

    if not all_units:
        return {}

    # Deduplicate by code_hash
    by_hash: dict[str, str] = {}
    for u in all_units:
        if u.code_hash not in by_hash:
            by_hash[u.code_hash] = u.llm_description

    raw_vectors = await generate_embeddings(by_hash)

    # raw_vectors is keyed by code_hash (since we passed {code_hash: desc})
    vectors: dict[str, list[float]] = raw_vectors

    # Persist to disk for potential reuse
    DATA_DIR.mkdir(exist_ok=True)

    hashes = sorted(vectors.keys())
    matrix = np.array([vectors[h] for h in hashes])
    np.save(str(DATA_DIR / f"vectors_{repo_id}.npy"), matrix)
    with open(DATA_DIR / f"vectors_{repo_id}_index.json", "w") as f:
        json.dump({h: i for i, h in enumerate(hashes)}, f)

    return vectors
