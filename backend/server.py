"""Personal website backend - FastAPI + MongoDB."""
import logging
import os
import time
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Optional

from dotenv import load_dotenv

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import cloudinary  # noqa: E402
import cloudinary.utils  # noqa: E402
from fastapi import APIRouter, Depends, FastAPI, HTTPException, Query  # noqa: E402
from motor.motor_asyncio import AsyncIOMotorClient  # noqa: E402
from pydantic import BaseModel, ConfigDict, Field  # noqa: E402
from starlette.middleware.cors import CORSMiddleware  # noqa: E402

from auth import (  # noqa: E402
    create_access_token,
    hash_password,
    require_admin,
    verify_password,
)
from seed_data import seed_if_empty  # noqa: E402

# ----- DB -----
mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

# ----- Cloudinary -----
cloudinary.config(
    cloud_name=os.environ["CLOUDINARY_CLOUD_NAME"],
    api_key=os.environ["CLOUDINARY_API_KEY"],
    api_secret=os.environ["CLOUDINARY_API_SECRET"],
    secure=True,
)

# ----- App -----
app = FastAPI(title="Personal Website API")
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("personal-site")


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


# =========================================================================
# Models
# =========================================================================
class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class IntroContent(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: str = ""
    title: str = ""
    tagline: str = ""
    bio: str = ""
    profile_image: str = ""
    social_links: List[dict] = Field(default_factory=list)
    resume_url: str = ""
    updated_at: str = ""


class ProfessionalContent(BaseModel):
    model_config = ConfigDict(extra="ignore")
    summary: str = ""
    github_url: str = ""
    resume_url: str = ""
    experiences: List[dict] = Field(default_factory=list)
    updated_at: str = ""


class HobbiesContent(BaseModel):
    model_config = ConfigDict(extra="ignore")
    intro: str = ""
    items: List[dict] = Field(default_factory=list)
    updated_at: str = ""


class Destination(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    slug: str
    name: str
    region: str = ""
    summary: str = ""
    cover_image: str = ""
    created_at: str = ""


class DestinationCreate(BaseModel):
    slug: str
    name: str
    region: str = ""
    summary: str = ""
    cover_image: str = ""


class BlogPost(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    destination_id: str
    slug: str
    title: str
    excerpt: str = ""
    cover_image: str = ""
    tags: List[str] = Field(default_factory=list)
    content: str = ""
    video_embed: str = ""
    published_at: str = ""
    created_at: str = ""


class BlogPostCreate(BaseModel):
    destination_id: str
    slug: str
    title: str
    excerpt: str = ""
    cover_image: str = ""
    tags: List[str] = Field(default_factory=list)
    content: str = ""
    video_embed: str = ""


# =========================================================================
# Auth routes
# =========================================================================
@api_router.post("/auth/login", response_model=TokenResponse)
async def login(body: LoginRequest):
    admin = await db.admin_users.find_one({"username": body.username}, {"_id": 0})
    if not admin or not verify_password(body.password, admin["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_access_token(body.username)
    return TokenResponse(access_token=token)


@api_router.get("/auth/me")
async def me(user: str = Depends(require_admin)):
    return {"username": user}


# =========================================================================
# Page content (intro, professional, hobbies)
# =========================================================================
async def _get_content(key: str) -> dict:
    doc = await db.page_content.find_one({"_key": key}, {"_id": 0, "_key": 0})
    return doc or {}


async def _set_content(key: str, payload: dict) -> dict:
    payload = {k: v for k, v in payload.items() if k not in ("_id", "_key")}
    payload["updated_at"] = now_iso()
    await db.page_content.update_one(
        {"_key": key},
        {"$set": payload, "$setOnInsert": {"_key": key}},
        upsert=True,
    )
    return await _get_content(key)


@api_router.get("/content/intro")
async def get_intro():
    return await _get_content("intro")


@api_router.put("/content/intro")
async def update_intro(payload: IntroContent, user: str = Depends(require_admin)):
    return await _set_content("intro", payload.model_dump())


@api_router.get("/content/professional")
async def get_professional():
    return await _get_content("professional")


@api_router.put("/content/professional")
async def update_professional(
    payload: ProfessionalContent, user: str = Depends(require_admin)
):
    return await _set_content("professional", payload.model_dump())


@api_router.get("/content/hobbies")
async def get_hobbies():
    return await _get_content("hobbies")


@api_router.put("/content/hobbies")
async def update_hobbies(
    payload: HobbiesContent, user: str = Depends(require_admin)
):
    return await _set_content("hobbies", payload.model_dump())


# =========================================================================
# Travel blog: destinations
# =========================================================================
@api_router.get("/destinations", response_model=List[Destination])
async def list_destinations():
    docs = await db.destinations.find({}, {"_id": 0}).to_list(500)
    return docs


@api_router.get("/destinations/{slug}", response_model=Destination)
async def get_destination(slug: str):
    doc = await db.destinations.find_one({"slug": slug}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Destination not found")
    return doc


@api_router.post("/destinations", response_model=Destination)
async def create_destination(
    body: DestinationCreate, user: str = Depends(require_admin)
):
    existing = await db.destinations.find_one({"slug": body.slug})
    if existing:
        raise HTTPException(status_code=409, detail="Slug already exists")
    doc = {
        "id": str(uuid.uuid4()),
        **body.model_dump(),
        "created_at": now_iso(),
    }
    await db.destinations.insert_one(doc.copy())
    return {k: v for k, v in doc.items() if k != "_id"}


@api_router.put("/destinations/{dest_id}", response_model=Destination)
async def update_destination(
    dest_id: str,
    body: DestinationCreate,
    user: str = Depends(require_admin),
):
    res = await db.destinations.update_one(
        {"id": dest_id}, {"$set": body.model_dump()}
    )
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Destination not found")
    doc = await db.destinations.find_one({"id": dest_id}, {"_id": 0})
    return doc


@api_router.delete("/destinations/{dest_id}")
async def delete_destination(dest_id: str, user: str = Depends(require_admin)):
    res = await db.destinations.delete_one({"id": dest_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Destination not found")
    await db.blog_posts.delete_many({"destination_id": dest_id})
    return {"ok": True}


# =========================================================================
# Travel blog: posts
# =========================================================================
@api_router.get("/posts", response_model=List[BlogPost])
async def list_posts(
    destination_id: Optional[str] = None,
    destination_slug: Optional[str] = None,
    tag: Optional[str] = None,
    search: Optional[str] = None,
    sort: str = Query("newest", pattern="^(newest|oldest)$"),
):
    query: dict = {}
    if destination_slug and not destination_id:
        dest = await db.destinations.find_one(
            {"slug": destination_slug}, {"_id": 0, "id": 1}
        )
        if dest:
            query["destination_id"] = dest["id"]
        else:
            return []
    if destination_id:
        query["destination_id"] = destination_id
    if tag:
        query["tags"] = tag
    if search:
        regex = {"$regex": search, "$options": "i"}
        query["$or"] = [
            {"title": regex},
            {"content": regex},
            {"excerpt": regex},
        ]

    direction = -1 if sort == "newest" else 1
    docs = (
        await db.blog_posts.find(query, {"_id": 0})
        .sort("published_at", direction)
        .to_list(1000)
    )
    return docs


@api_router.get("/posts/tags")
async def list_tags():
    pipeline = [
        {"$unwind": "$tags"},
        {"$group": {"_id": "$tags", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
    ]
    out = []
    async for row in db.blog_posts.aggregate(pipeline):
        out.append({"tag": row["_id"], "count": row["count"]})
    return out


@api_router.get("/posts/{slug}", response_model=BlogPost)
async def get_post(slug: str):
    doc = await db.blog_posts.find_one({"slug": slug}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Post not found")
    return doc


@api_router.post("/posts", response_model=BlogPost)
async def create_post(body: BlogPostCreate, user: str = Depends(require_admin)):
    existing = await db.blog_posts.find_one({"slug": body.slug})
    if existing:
        raise HTTPException(status_code=409, detail="Slug already exists")
    dest = await db.destinations.find_one({"id": body.destination_id})
    if not dest:
        raise HTTPException(status_code=400, detail="Destination not found")
    doc = {
        "id": str(uuid.uuid4()),
        **body.model_dump(),
        "published_at": now_iso(),
        "created_at": now_iso(),
    }
    await db.blog_posts.insert_one(doc.copy())
    return {k: v for k, v in doc.items() if k != "_id"}


@api_router.put("/posts/{post_id}", response_model=BlogPost)
async def update_post(
    post_id: str, body: BlogPostCreate, user: str = Depends(require_admin)
):
    res = await db.blog_posts.update_one(
        {"id": post_id}, {"$set": body.model_dump()}
    )
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Post not found")
    doc = await db.blog_posts.find_one({"id": post_id}, {"_id": 0})
    return doc


@api_router.delete("/posts/{post_id}")
async def delete_post(post_id: str, user: str = Depends(require_admin)):
    res = await db.blog_posts.delete_one({"id": post_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Post not found")
    return {"ok": True}


# =========================================================================
# Cloudinary signed upload (admin only)
# =========================================================================
@api_router.get("/cloudinary/signature")
async def cloudinary_signature(
    folder: str = Query("uploads/personal-website"),
    resource_type: str = Query("image", pattern="^(image|video)$"),
    user: str = Depends(require_admin),
):
    if not folder.startswith("uploads/"):
        raise HTTPException(status_code=400, detail="folder must start with 'uploads/'")
    timestamp = int(time.time())
    params = {
        "timestamp": timestamp,
        "folder": folder,
    }
    signature = cloudinary.utils.api_sign_request(
        params, os.environ["CLOUDINARY_API_SECRET"]
    )
    return {
        "signature": signature,
        "timestamp": timestamp,
        "cloud_name": os.environ["CLOUDINARY_CLOUD_NAME"],
        "api_key": os.environ["CLOUDINARY_API_KEY"],
        "folder": folder,
        "resource_type": resource_type,
    }


# =========================================================================
# Health
# =========================================================================
@api_router.get("/")
async def root():
    return {"message": "Personal Website API", "ok": True}


# =========================================================================
# Startup: seed admin + content
# =========================================================================
@app.on_event("startup")
async def on_startup():
    # Seed admin user
    admin_username = os.environ["ADMIN_USERNAME"]
    admin_password = os.environ["ADMIN_PASSWORD"]
    existing = await db.admin_users.find_one({"username": admin_username})
    if not existing:
        await db.admin_users.insert_one(
            {
                "username": admin_username,
                "password_hash": hash_password(admin_password),
                "created_at": now_iso(),
            }
        )
        logger.info(f"Seeded admin user: {admin_username}")

    # Seed placeholder content
    await seed_if_empty(db)
    logger.info("Startup seed complete.")


@app.on_event("shutdown")
async def on_shutdown():
    client.close()


# =========================================================================
# Mount router and CORS
# =========================================================================
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)
