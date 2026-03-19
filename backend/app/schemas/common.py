"""Shared type aliases for the GraphDev schema layer."""

from typing import Literal

EdgeType = Literal["calls", "imports", "inherits", "references", "contains"]

DiffType = Literal["added", "removed", "modified", "moved"]
