import os
from pathlib import Path

from dotenv import load_dotenv

_backend_dir = Path(__file__).resolve().parent.parent.parent
load_dotenv(_backend_dir / ".env.local")
load_dotenv(_backend_dir / ".env")

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
ENV = os.getenv("ENV", "dev")
