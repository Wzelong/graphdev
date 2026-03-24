"""Point-in-time snapshot of a parsed repository."""

from datetime import datetime, timezone
from uuid import uuid4

from sqlmodel import Field, SQLModel


class ProjectGraphSnapshot(SQLModel, table=True):
    id: str = Field(default_factory=lambda: str(uuid4()), primary_key=True, description="UUID primary key")
    repo_id: str = Field(foreign_key="repo.id", description="Owning repository")
    commit_sha: str = Field(description="Git commit SHA this snapshot represents")
    parent_snapshot_id: str | None = Field(default=None, foreign_key="projectgraphsnapshot.id", description="Previous snapshot in branch history, for history slider")
    branch_name: str | None = Field(default=None, description="Branch name at snapshot time")
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc), description="When the snapshot was created")
