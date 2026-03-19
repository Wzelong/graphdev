"""Cross-snapshot diff records between code units."""

from uuid import uuid4

from sqlmodel import Field, SQLModel


class CodeUnitDiff(SQLModel, table=True):
    id: str = Field(default_factory=lambda: str(uuid4()), primary_key=True, description="UUID primary key")
    from_snapshot_id: str = Field(foreign_key="projectgraphsnapshot.id", description="Earlier snapshot")
    to_snapshot_id: str = Field(foreign_key="projectgraphsnapshot.id", description="Later snapshot")
    from_unit_id: str | None = Field(default=None, foreign_key="codeunit.id", description="Code unit in earlier snapshot (null if added)")
    to_unit_id: str | None = Field(default=None, foreign_key="codeunit.id", description="Code unit in later snapshot (null if removed)")
    diff_type: str = Field(description="Change kind: added, removed, modified, moved")
