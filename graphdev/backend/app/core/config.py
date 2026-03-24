import os
from pathlib import Path

from dotenv import load_dotenv

_backend_dir = Path(__file__).resolve().parent.parent.parent
load_dotenv(_backend_dir / ".env.local")
load_dotenv(_backend_dir / ".env")

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
GRAPHDEV_API_SECRET = os.getenv("GRAPHDEV_API_SECRET", "")
ENV = os.getenv("ENV", "dev")
DATA_DIR = _backend_dir / "data"
REPOS_DIR = Path(os.getenv("REPOS_DIR", str(DATA_DIR / "repos")))
