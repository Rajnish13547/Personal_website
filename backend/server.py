"""Personal website backend - FastAPI + MongoDB. Lifespan + router-only."""
import json
import logging
import os
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import cloudinary  # noqa: E402
from fastapi import APIRouter, FastAPI  # noqa: E402
from starlette.middleware.cors import CORSMiddleware  # noqa: E402

from auth import hash_password  # noqa: E402
from db import client, db  # noqa: E402
from routes.auth_routes import router as auth_router  # noqa: E402
from routes.blog_routes import router as blog_router  # noqa: E402
from routes.cloudinary_routes import router as cloudinary_router  # noqa: E402
from routes.content_routes import router as content_router  # noqa: E402
from routes.translations_routes import router as translations_router  # noqa: E402
from seed_data import seed_if_empty, seed_translations_if_empty  # noqa: E402

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("personal-site")

# Cloudinary
cloudinary.config(
    cloud_name=os.environ["CLOUDINARY_CLOUD_NAME"],
    api_key=os.environ["CLOUDINARY_API_KEY"],
    api_secret=os.environ["CLOUDINARY_API_SECRET"],
    secure=True,
)


def _flatten_locale(prefix: str, obj: dict, out: dict) -> None:
    for k, v in obj.items():
        key = f"{prefix}.{k}" if prefix else k
        if isinstance(v, dict):
            _flatten_locale(key, v, out)
        else:
            out[key] = v


def _load_bundled_translations() -> dict:
    """Read the bundled locale JSONs from the frontend src dir, flatten to dotted keys."""
    base = ROOT_DIR.parent / "frontend" / "src" / "locales"
    out = {}
    for lang in ("en", "ja", "nl"):
        path = base / lang / "translation.json"
        if path.exists():
            with path.open("r", encoding="utf-8") as f:
                flat: dict = {}
                _flatten_locale("", json.load(f), flat)
                out[lang] = flat
        else:
            out[lang] = {}
    return out


@asynccontextmanager
async def lifespan(_: FastAPI):
    # ---- startup ----
    admin_username = os.environ["ADMIN_USERNAME"]
    if not await db.admin_users.find_one({"username": admin_username}):
        from datetime import datetime, timezone

        await db.admin_users.insert_one(
            {
                "username": admin_username,
                "password_hash": hash_password(os.environ["ADMIN_PASSWORD"]),
                "created_at": datetime.now(timezone.utc).isoformat(),
            }
        )
        logger.info(f"Seeded admin user: {admin_username}")

    await seed_if_empty(db)
    await seed_translations_if_empty(db, _load_bundled_translations())
    logger.info("Startup seed complete.")

    yield

    # ---- shutdown ----
    client.close()


app = FastAPI(title="Personal Website API", lifespan=lifespan)

api_router = APIRouter(prefix="/api")
api_router.include_router(auth_router)
api_router.include_router(content_router)
api_router.include_router(blog_router)
api_router.include_router(cloudinary_router)
api_router.include_router(translations_router)


@api_router.get("/")
async def root():
    return {"message": "Personal Website API", "ok": True}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=[
        o.strip()
        for o in os.environ.get("CORS_ORIGINS", "").split(",")
        if o.strip()
    ],
    allow_methods=["*"],
    allow_headers=["*"],
)
