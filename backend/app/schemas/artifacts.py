"""Pydantic manifests for external artifact files."""

from pydantic import BaseModel


class EmbeddingArtifactManifest(BaseModel):
    """Manifest describing one embedding vector file."""

    snapshot_id: str
    model_name: str
    model_version: str
    source_kind: str
    vector_file: str
    dimension: int
    record_count: int


class ClusterLabelArtifact(BaseModel):
    """Human-readable labels keyed by cluster id."""

    snapshot_id: str
    labels: dict[str, str]


class SnapshotArtifactManifest(BaseModel):
    """Top-level manifest linking all artifact files for a snapshot."""

    snapshot_id: str
    embeddings_manifest_file: str
    layout_file: str
    cluster_labels_file: str
