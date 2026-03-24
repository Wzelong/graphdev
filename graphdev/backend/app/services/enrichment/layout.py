"""Compute 2D positions for all CodeUnits using UMAP projection.

Strategy: fit on latest snapshot, transform all.

The UMAP model is trained on the latest (most complete) snapshot's vectors,
establishing a stable 2D coordinate space. Historical snapshots are then
projected into this same space using reducer.transform().

Because positions are assigned by code_hash, the same code unit gets the
same (x, y) in every snapshot it appears in. This ensures the history slider
shows smooth evolution: units hold position, new ones appear at their
semantic location, deleted ones disappear without disturbing the layout.
"""

from __future__ import annotations

import joblib
import numpy as np
import umap
from sqlmodel import Session, select

from app.core.config import DATA_DIR
from app.models import CodeUnit, ProjectGraphSnapshot

UMAP_RANDOM_STATE = 42


def compute_layout(
    repo_id: str,
    vectors: dict[str, list[float]],
    session: Session,
) -> int:
    """Compute and persist 2D positions for all CodeUnits across all snapshots.

    Args:
        repo_id: The repo whose snapshots to lay out.
        vectors: {code_hash: vector} mapping covering all units.
        session: DB session.

    Returns:
        Number of CodeUnit rows updated with positions.
    """
    snapshots = session.exec(
        select(ProjectGraphSnapshot)
        .where(ProjectGraphSnapshot.repo_id == repo_id)
        .order_by(ProjectGraphSnapshot.created_at.asc())
    ).all()
    if not snapshots:
        return 0

    latest = snapshots[-1]
    latest_units = session.exec(
        select(CodeUnit).where(CodeUnit.snapshot_id == latest.id)
    ).all()

    # Collect vectors for units in the latest snapshot
    fit_hashes: list[str] = []
    fit_rows: list[list[float]] = []
    for u in latest_units:
        if u.code_hash in vectors and u.code_hash not in fit_hashes:
            fit_hashes.append(u.code_hash)
            fit_rows.append(vectors[u.code_hash])

    if len(fit_rows) < 5:
        return 0

    fit_matrix = np.array(fit_rows)

    # Fit UMAP on latest snapshot's vectors
    n_neighbors = min(15, len(fit_matrix) - 1)
    reducer = umap.UMAP(
        n_components=2,
        random_state=UMAP_RANDOM_STATE,
        n_neighbors=n_neighbors,
    )
    fit_coords = reducer.fit_transform(fit_matrix)

    DATA_DIR.mkdir(exist_ok=True)
    joblib.dump(reducer, DATA_DIR / f"reducer_{repo_id}.pkl")

    # Map code_hash → (x, y) from the fit
    hash_to_pos: dict[str, tuple[float, float]] = {}
    for i, ch in enumerate(fit_hashes):
        hash_to_pos[ch] = (float(fit_coords[i][0]), float(fit_coords[i][1]))

    # Find code_hashes that only exist in historical snapshots (deleted before latest)
    all_hashes_in_history: set[str] = set()
    for snap in snapshots[:-1]:
        hist_units = session.exec(
            select(CodeUnit.code_hash)
            .where(CodeUnit.snapshot_id == snap.id)
            .distinct()
        ).all()
        all_hashes_in_history.update(hist_units)

    historical_only = [
        ch for ch in all_hashes_in_history
        if ch not in hash_to_pos and ch in vectors
    ]

    # Project historical-only units into the same 2D space
    if historical_only:
        hist_matrix = np.array([vectors[ch] for ch in historical_only])
        hist_coords = reducer.transform(hist_matrix)
        for i, ch in enumerate(historical_only):
            hash_to_pos[ch] = (float(hist_coords[i][0]), float(hist_coords[i][1]))

    # Write positions to all CodeUnit rows across all snapshots
    updated = 0
    for snap in snapshots:
        snap_units = session.exec(
            select(CodeUnit).where(CodeUnit.snapshot_id == snap.id)
        ).all()
        for u in snap_units:
            pos = hash_to_pos.get(u.code_hash)
            if pos:
                u.x = pos[0]
                u.y = pos[1]
                session.add(u)
                updated += 1

    session.commit()
    return updated
