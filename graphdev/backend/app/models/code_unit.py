"""Parsed symbol extracted from source code."""

from uuid import uuid4

from sqlmodel import Field, SQLModel


class CodeUnit(SQLModel, table=True):
    id: str = Field(default_factory=lambda: str(uuid4()), primary_key=True, description="UUID primary key")
    snapshot_id: str = Field(foreign_key="projectgraphsnapshot.id", index=True, description="Parent snapshot")
    file_path: str = Field(description="Repo-relative file path")
    symbol_name: str = Field(description="Short symbol name")
    qualname: str = Field(description="Fully-qualified name within the project")
    kind: str = Field(description="Symbol kind: function, component, api_handler, hook")
    runtime: str = Field(description="Execution environment: client, server, shared")
    language: str = Field(description="Source language, e.g. python, typescript")
    start_line: int = Field(description="First line number in source file")
    end_line: int = Field(description="Last line number in source file")
    code_hash: str = Field(index=True, description="Content hash for dedup across snapshots")
    source_text: str = Field(description="Raw source code of the symbol")
    llm_description: str | None = Field(default=None, description="LLM-generated summary of this unit")
    embedding_id: str | None = Field(default=None, foreign_key="embeddingrecord.id", description="Associated embedding record")
    x: float = Field(default=0.0, description="2D layout x-coordinate from UMAP projection")
    y: float = Field(default=0.0, description="2D layout y-coordinate from UMAP projection")
