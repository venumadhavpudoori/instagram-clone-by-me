from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.config import get_settings
from app.database import Base, engine
from app.routers.auth import router as auth_router
from app.routers.comments import router as comments_router
from app.routers.posts import router as posts_router
from app.routers.users import router as users_router

settings = get_settings()


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Create database tables on startup and ensure incremental columns exist."""
    Base.metadata.create_all(bind=engine)
    with engine.begin() as conn:
        conn.execute(
            text(
                "ALTER TABLE comments ADD COLUMN IF NOT EXISTS "
                "parent_id INTEGER REFERENCES comments(id) ON DELETE CASCADE"
            )
        )
        conn.execute(
            text("CREATE INDEX IF NOT EXISTS ix_comments_parent_id ON comments (parent_id)")
        )
        conn.execute(
            text("ALTER TABLE posts ADD COLUMN IF NOT EXISTS bento_cards JSON NOT NULL DEFAULT '[]'::json")
        )
    yield


app = FastAPI(
    title="Instagram Clone API",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(posts_router)
app.include_router(comments_router)
app.include_router(users_router)


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}
