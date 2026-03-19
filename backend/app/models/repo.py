"""Repository root entity."""

from uuid import uuid4

from sqlmodel import Field, SQLModel


class Repo(SQLModel, table=True):
    id: str = Field(default_factory=lambda: str(uuid4()), primary_key=True, description="UUID primary key")
    name: str = Field(description="Display name of the repository")
    root_path: str = Field(description="Absolute path to the local clone")
    remote_url: str | None = Field(default=None, description="Git remote origin URL")
