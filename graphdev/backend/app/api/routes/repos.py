from __future__ import annotations

import logging
import subprocess
from datetime import datetime, timezone
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from app.core.auth import require_api_key
from app.core.config import REPOS_DIR
from app.core.database import get_session
from app.models import CodeUnit, GraphEdge, ProjectGraphSnapshot, Repo, WorkflowCost
from app.schemas.api import IngestResult, RepoCreate, RepoOut
from app.services.parser import parse_project

logger = logging.getLogger("graphdev.ingest")

router = APIRouter(prefix="/api/repos", tags=["repos"])


def _repo_dir(repo_id: str) -> Path:
    return REPOS_DIR / repo_id


@router.get("", response_model=list[RepoOut])
def list_repos(session: Session = Depends(get_session)):
    repos = session.exec(select(Repo)).all()
    return [RepoOut(id=r.id, name=r.name, remote_url=r.remote_url, welcome_message=r.welcome_message) for r in repos]


def _git(repo_dir: Path, *args: str) -> str:
    result = subprocess.run(
        ["git", "-C", str(repo_dir), *args],
        capture_output=True,
        text=True,
    )
    if result.returncode != 0:
        raise RuntimeError(f"git {' '.join(args)} failed: {result.stderr.strip()}")
    return result.stdout.strip()


@router.post("", response_model=RepoOut)
def create_repo(body: RepoCreate, session: Session = Depends(get_session), _: None = Depends(require_api_key)):
    existing = session.exec(select(Repo).where(Repo.remote_url == body.url)).first()
    if existing:
        raise HTTPException(409, "Repository already exists")
    repo = Repo(name=body.name, remote_url=body.url)
    dest = _repo_dir(repo.id)
    dest.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ["git", "clone", body.url, str(dest)],
        check=True,
        capture_output=True,
        text=True,
    )
    session.add(repo)
    session.commit()
    session.refresh(repo)
    return RepoOut(id=repo.id, name=repo.name, remote_url=repo.remote_url, welcome_message=repo.welcome_message)


@router.post("/{repo_id}/ingest", response_model=IngestResult)
def ingest_repo(repo_id: str, session: Session = Depends(get_session), _: None = Depends(require_api_key)):
    repo = session.get(Repo, repo_id)
    if not repo:
        raise HTTPException(404, "Repo not found")

    repo_dir = _repo_dir(repo_id)
    if not repo_dir.exists():
        raise HTTPException(400, "Repo directory missing")

    latest = session.exec(
        select(ProjectGraphSnapshot)
        .where(ProjectGraphSnapshot.repo_id == repo_id)
        .order_by(ProjectGraphSnapshot.created_at.desc())
    ).first()

    log_args = ["log", "--reverse", "--format=%H", "main"]
    if latest:
        log_args.append(f"--after={latest.created_at.isoformat()}")
        shas = _git(repo_dir, *log_args).splitlines()
        shas = [s for s in shas if s and s != latest.commit_sha]
    else:
        shas = _git(repo_dir, *log_args).splitlines()
        shas = [s for s in shas if s]

    if not shas:
        return IngestResult(snapshots_created=0, latest_snapshot_id=latest.id if latest else None)

    parent_id = latest.id if latest else None
    prev_units: dict[str, CodeUnit] = {}

    if latest:
        existing = session.exec(
            select(CodeUnit).where(CodeUnit.snapshot_id == latest.id)
        ).all()
        prev_units = {u.qualname: u for u in existing}

    logger.info(f"ingesting {len(shas)} commits for repo={repo_id}")

    created = 0
    last_snapshot_id = None

    for sha in shas:
        _git(repo_dir, "checkout", sha, "--quiet")

        commit_message = _git(repo_dir, "log", "-1", "--format=%s", sha)
        commit_time_str = _git(repo_dir, "log", "-1", "--format=%aI", sha)
        commit_time = datetime.fromisoformat(commit_time_str).astimezone(timezone.utc)

        parsed_units, parsed_edges = parse_project(str(repo_dir))

        new_qualnames: dict[str, str] = {}
        for pu in parsed_units:
            new_qualnames[pu.qualname] = pu.code_hash

        prev_qualname_hashes: dict[str, str] = {qn: u.code_hash for qn, u in prev_units.items()}
        units_added = len([qn for qn in new_qualnames if qn not in prev_qualname_hashes])
        units_removed = len([qn for qn in prev_qualname_hashes if qn not in new_qualnames])
        units_modified = len([qn for qn in new_qualnames if qn in prev_qualname_hashes and new_qualnames[qn] != prev_qualname_hashes[qn]])

        snapshot = ProjectGraphSnapshot(
            repo_id=repo_id,
            commit_sha=sha,
            commit_message=commit_message,
            commit_time=commit_time,
            parent_snapshot_id=parent_id,
            branch_name="main",
            units_added=units_added,
            units_modified=units_modified,
            units_removed=units_removed,
        )
        session.add(snapshot)
        session.flush()

        qualname_to_id: dict[str, str] = {}
        new_prev: dict[str, CodeUnit] = {}

        for pu in parsed_units:
            carried = prev_units.get(pu.qualname)
            if carried and carried.code_hash == pu.code_hash:
                cu = CodeUnit(
                    snapshot_id=snapshot.id,
                    file_path=carried.file_path,
                    symbol_name=carried.symbol_name,
                    qualname=carried.qualname,
                    kind=carried.kind,
                    runtime=carried.runtime,
                    language=carried.language,
                    start_line=carried.start_line,
                    end_line=carried.end_line,
                    code_hash=carried.code_hash,
                    source_text=carried.source_text,
                    llm_description=carried.llm_description,
                    embedding_id=None,
                )
            else:
                cu = CodeUnit(
                    snapshot_id=snapshot.id,
                    file_path=pu.file_path,
                    symbol_name=pu.symbol_name,
                    qualname=pu.qualname,
                    kind=pu.kind,
                    runtime=pu.runtime,
                    language=pu.language,
                    start_line=pu.start_line,
                    end_line=pu.end_line,
                    code_hash=pu.code_hash,
                    source_text=pu.source_text,
                )
            session.add(cu)
            session.flush()
            qualname_to_id[cu.qualname] = cu.id
            new_prev[cu.qualname] = cu

        for pe in parsed_edges:
            src_id = qualname_to_id.get(pe.source_qualname)
            tgt_id = qualname_to_id.get(pe.target_qualname)
            if src_id and tgt_id:
                edge = GraphEdge(
                    snapshot_id=snapshot.id,
                    source_unit_id=src_id,
                    target_unit_id=tgt_id,
                    edge_type=pe.edge_type,
                )
                session.add(edge)

        session.commit()
        prev_units = new_prev
        parent_id = snapshot.id
        last_snapshot_id = snapshot.id
        created += 1
        logger.info(f"commit {created}/{len(shas)} sha={sha[:8]} +{units_added} ~{units_modified} -{units_removed} units={len(parsed_units)} edges={len(parsed_edges)}")

    _git(repo_dir, "checkout", "main", "--quiet")

    return IngestResult(snapshots_created=created, latest_snapshot_id=last_snapshot_id)


@router.post("/{repo_id}/enrich")
async def enrich_repo_endpoint(repo_id: str, session: Session = Depends(get_session), _: None = Depends(require_api_key)):
    """Run the full enrichment pipeline: descriptions → embeddings → clustering → layout."""
    from app.services.enrichment import enrich_repo

    repo = session.get(Repo, repo_id)
    if not repo:
        raise HTTPException(404, "Repo not found")

    result = await enrich_repo(repo_id, session)
    return result


@router.get("/{repo_id}/costs")
def get_costs(repo_id: str, session: Session = Depends(get_session)):
    repo = session.get(Repo, repo_id)
    if not repo:
        raise HTTPException(404, "Repo not found")
    costs = session.exec(
        select(WorkflowCost)
        .where(WorkflowCost.repo_id == repo_id)
        .order_by(WorkflowCost.started_at.desc())
    ).all()
    return costs
