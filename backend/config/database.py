import logging
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from config.settings import settings

logger = logging.getLogger(__name__)


def _fix_url(url: str) -> str:
    """Render gives postgres:// — SQLAlchemy needs postgresql://"""
    if url.startswith("postgres://"):
        url = url.replace("postgres://", "postgresql://", 1)
    elif url.startswith("mysql://"):
        url = url.replace("mysql://", "mysql+pymysql://", 1)
    return url


DATABASE_URL = _fix_url(settings.DATABASE_URL)
IS_POSTGRES = DATABASE_URL.startswith("postgresql")

connect_args = {}
if IS_POSTGRES:
    # Render requires SSL for external connections
    connect_args = {"sslmode": "require"}

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_recycle=300,
    pool_size=5,
    max_overflow=10,
    echo=settings.DEBUG,
    connect_args=connect_args,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
