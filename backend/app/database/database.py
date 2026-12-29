from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from dotenv import load_dotenv
import os
from urllib.parse import quote_plus

# Load environment variables reliably from backend/.env and current dir
base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
backend_env_path = os.path.join(base_dir, ".env")
load_dotenv(backend_env_path)
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    if os.getenv("RENDER") or os.getenv("FOODBRIDGE_PRODUCTION"):
        raise RuntimeError("A persistent DATABASE_URL is required")
    DATABASE_URL = "sqlite:///./foodbridge.db"
DATABASE_URL = DATABASE_URL.replace("postgres://","postgresql://",1)
if DATABASE_URL.startswith("sqlite") and (os.getenv("RENDER") or os.getenv("FOODBRIDGE_PRODUCTION")):
    raise RuntimeError("SQLite is for local development only")
engine = create_engine(DATABASE_URL, pool_pre_ping=True, hide_parameters=True,
    connect_args={"check_same_thread":False} if DATABASE_URL.startswith("sqlite") else {})

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
