from fastapi import FastAPI

import app.models  # noqa: F401 — register SQLModel tables before create_all
from app.api.routes.health import router as health_router
from app.core.database import init_db

app = FastAPI(title="GraphDev")

app.include_router(health_router)


@app.on_event("startup")
def on_startup():
    init_db()
