"""
Async SQLAlchemy database setup.
Uses SQLite by default (no server needed).
Switch DATABASE_URL in .env to postgresql+asyncpg://... for PostgreSQL.
"""
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase

from core.config import settings

# SQLite: enable WAL mode for async concurrency
connect_args = {}
if settings.DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_async_engine(
    settings.DATABASE_URL,
    echo=False,
    connect_args=connect_args,
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine, class_=AsyncSession, expire_on_commit=False
)


class Base(DeclarativeBase):
    pass


async def get_db():
    """FastAPI dependency — yields an async DB session."""
    async with AsyncSessionLocal() as session:
        yield session


async def create_tables():
    """Create all tables at startup (SQLite-compatible)."""
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
