"""Travel blog: destinations, posts, tags. Posts include per-locale translations."""
import uuid
from datetime import datetime, timezone
from typing import Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field

from auth import require_admin
from db import db

router = APIRouter(tags=["blog"])


def now_iso():
    return datetime.now(timezone.utc).isoformat()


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
    title_translations: Dict[str, str] = Field(default_factory=dict)
    excerpt_translations: Dict[str, str] = Field(default_factory=dict)
    content_translations: Dict[str, str] = Field(default_factory=dict)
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
    title_translations: Dict[str, str] = Field(default_factory=dict)
    excerpt_translations: Dict[str, str] = Field(default_factory=dict)
    content_translations: Dict[str, str] = Field(default_factory=dict)


# ---------- Destinations ----------
@router.get("/destinations", response_model=List[Destination])
async def list_destinations():
    return await db.destinations.find({}, {"_id": 0}).to_list(500)


@router.get("/destinations/{slug}", response_model=Destination)
async def get_destination(slug: str):
    doc = await db.destinations.find_one({"slug": slug}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Destination not found")
    return doc


@router.post("/destinations", response_model=Destination)
async def create_destination(
    body: DestinationCreate, user: str = Depends(require_admin)
):
    if await db.destinations.find_one({"slug": body.slug}):
        raise HTTPException(status_code=409, detail="Slug already exists")
    doc = {"id": str(uuid.uuid4()), **body.model_dump(), "created_at": now_iso()}
    await db.destinations.insert_one(doc.copy())
    return {k: v for k, v in doc.items() if k != "_id"}


@router.put("/destinations/{dest_id}", response_model=Destination)
async def update_destination(
    dest_id: str, body: DestinationCreate, user: str = Depends(require_admin)
):
    res = await db.destinations.update_one(
        {"id": dest_id}, {"$set": body.model_dump()}
    )
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Destination not found")
    return await db.destinations.find_one({"id": dest_id}, {"_id": 0})


@router.delete("/destinations/{dest_id}")
async def delete_destination(dest_id: str, user: str = Depends(require_admin)):
    res = await db.destinations.delete_one({"id": dest_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Destination not found")
    await db.blog_posts.delete_many({"destination_id": dest_id})
    return {"ok": True}


# ---------- Posts ----------
@router.get("/posts", response_model=List[BlogPost])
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
    return (
        await db.blog_posts.find(query, {"_id": 0})
        .sort("published_at", direction)
        .to_list(1000)
    )


@router.get("/posts/tags")
async def list_tags():
    pipeline = [
        {"$unwind": "$tags"},
        {"$group": {"_id": "$tags", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
    ]
    return [
        {"tag": row["_id"], "count": row["count"]}
        async for row in db.blog_posts.aggregate(pipeline)
    ]


@router.get("/posts/{slug}", response_model=BlogPost)
async def get_post(slug: str):
    doc = await db.blog_posts.find_one({"slug": slug}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Post not found")
    return doc


@router.post("/posts", response_model=BlogPost)
async def create_post(body: BlogPostCreate, user: str = Depends(require_admin)):
    if await db.blog_posts.find_one({"slug": body.slug}):
        raise HTTPException(status_code=409, detail="Slug already exists")
    if not await db.destinations.find_one({"id": body.destination_id}):
        raise HTTPException(status_code=400, detail="Destination not found")
    doc = {
        "id": str(uuid.uuid4()),
        **body.model_dump(),
        "published_at": now_iso(),
        "created_at": now_iso(),
    }
    await db.blog_posts.insert_one(doc.copy())
    return {k: v for k, v in doc.items() if k != "_id"}


@router.put("/posts/{post_id}", response_model=BlogPost)
async def update_post(
    post_id: str, body: BlogPostCreate, user: str = Depends(require_admin)
):
    res = await db.blog_posts.update_one(
        {"id": post_id}, {"$set": body.model_dump()}
    )
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Post not found")
    return await db.blog_posts.find_one({"id": post_id}, {"_id": 0})


@router.delete("/posts/{post_id}")
async def delete_post(post_id: str, user: str = Depends(require_admin)):
    res = await db.blog_posts.delete_one({"id": post_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Post not found")
    return {"ok": True}
