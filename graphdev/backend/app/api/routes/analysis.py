from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select

from app.core.auth import require_api_key
from app.core.config import REPOS_DIR
from app.core.database import get_session
from app.models import ProjectGraphSnapshot, Repo
from app.schemas.api import AnalyzeMRRequest, ImpactReport
from app.services.analysis.impact import analyze_mr
from app.services.cost import persist_tracker, start_tracker

router = APIRouter(prefix="/api/repos/{repo_id}", tags=["analysis"])


@router.post("/analyze-mr", response_model=ImpactReport)
async def analyze_merge_request(
    repo_id: str,
    body: AnalyzeMRRequest,
    session: Session = Depends(get_session),
    _: None = Depends(require_api_key),
):
    repo = session.get(Repo, repo_id)
    if not repo:
        raise HTTPException(404, "Repo not found")

    snapshot = session.exec(
        select(ProjectGraphSnapshot)
        .where(ProjectGraphSnapshot.repo_id == repo_id)
        .order_by(ProjectGraphSnapshot.created_at.desc())
    ).first()
    if not snapshot:
        raise HTTPException(400, "No snapshots found, run ingest first")

    repo_dir = REPOS_DIR / repo_id
    repo_root = str(repo_dir) if repo_dir.exists() else None

    tracker = start_tracker("analyze_mr", repo_id)
    result = await analyze_mr(snapshot, body, repo_root, session)
    persist_tracker(tracker, session)

    return result
