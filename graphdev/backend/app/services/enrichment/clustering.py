"""Cluster CodeUnits using HDBSCAN on embedding vectors.

HDBSCAN automatically determines the number of clusters based on
density in the embedding space. Units in sparse regions are labeled
as noise (-1) rather than forced into a cluster.

Cluster labels are derived from the centroid unit's file path,
extracting the domain name from patterns like features/{domain}/.
"""

from __future__ import annotations

import numpy as np
import hdbscan
from sqlmodel import Session, select

from app.models import ClusterMember, CodeUnit, FeatureCluster


def cluster_snapshot(
    snapshot_id: str,
    vectors: dict[str, list[float]],
    session: Session,
    min_cluster_size: int = 5,
) -> int:
    """Cluster units in a snapshot using HDBSCAN on their embedding vectors.

    Args:
        snapshot_id: The snapshot to cluster.
        vectors: {code_hash: vector} mapping for all units with embeddings.
        session: DB session.
        min_cluster_size: Minimum points to form a cluster. Lower = more clusters.

    Returns:
        Number of clusters found (excluding noise).
    """
    units = session.exec(
        select(CodeUnit).where(CodeUnit.snapshot_id == snapshot_id)
    ).all()

    HUB_CLUSTER_THRESHOLD = 0.3
    indexed_units: list[CodeUnit] = []
    matrix_rows: list[list[float]] = []
    for u in units:
        if u.hub_score > HUB_CLUSTER_THRESHOLD:
            continue
        vec = vectors.get(u.code_hash)
        if vec is not None:
            indexed_units.append(u)
            matrix_rows.append(vec)

    if len(indexed_units) < min_cluster_size:
        return 0

    matrix = np.array(matrix_rows)

    clusterer = hdbscan.HDBSCAN(
        min_cluster_size=min_cluster_size,
        min_samples=2,
        metric="euclidean",
    )
    labels = clusterer.fit_predict(matrix)

    # Clear existing clusters for this snapshot
    _clear_clusters(snapshot_id, session)

    # Group units by cluster label (skip noise = -1)
    cluster_groups: dict[int, list[int]] = {}
    for i, label in enumerate(labels):
        if label >= 0:
            cluster_groups.setdefault(label, []).append(i)

    # Create FeatureCluster + ClusterMember for each group
    for label_idx, member_indices in cluster_groups.items():
        # Find centroid: unit closest to cluster mean
        cluster_vecs = matrix[member_indices]
        centroid_vec = cluster_vecs.mean(axis=0)
        distances = np.linalg.norm(cluster_vecs - centroid_vec, axis=1)
        centroid_local = int(np.argmin(distances))
        centroid_unit = indexed_units[member_indices[centroid_local]]

        cluster = FeatureCluster(
            snapshot_id=snapshot_id,
            method="hdbscan",
            method_version="1",
            label=_derive_cluster_label(centroid_unit),
            centroid_unit_id=centroid_unit.id,
        )
        session.add(cluster)
        session.flush()

        for idx in member_indices:
            session.add(ClusterMember(
                cluster_id=cluster.id,
                code_unit_id=indexed_units[idx].id,
            ))

    session.commit()
    return len(cluster_groups)


def _clear_clusters(snapshot_id: str, session: Session):
    """Remove all clusters and memberships for a snapshot."""
    existing = session.exec(
        select(FeatureCluster).where(FeatureCluster.snapshot_id == snapshot_id)
    ).all()
    for c in existing:
        members = session.exec(
            select(ClusterMember).where(ClusterMember.cluster_id == c.id)
        ).all()
        for m in members:
            session.delete(m)
        session.delete(c)
    session.commit()


def _derive_cluster_label(unit: CodeUnit) -> str:
    """Extract a human-readable cluster label from the centroid unit's file path.

    Looks for patterns like features/{domain}/ or api/{domain}/.
    Falls back to parent directory name.
    """
    parts = unit.file_path.split("/")
    for i, p in enumerate(parts):
        if p in ("features", "api") and i + 1 < len(parts):
            return parts[i + 1]
    if len(parts) >= 2:
        return parts[-2]
    return unit.kind
