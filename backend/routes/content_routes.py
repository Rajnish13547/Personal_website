"""Page content: intro, professional, hobbies."""
from datetime import datetime, timezone
from typing import List

from fastapi import APIRouter, Depends
from pydantic import BaseModel, ConfigDict, Field

from auth import require_admin
from db import db

router = APIRouter(prefix="/content", tags=["content"])


def now_iso():
    return datetime.now(timezone.utc).isoformat()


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


async def _get(key: str) -> dict:
    doc = await db.page_content.find_one({"_key": key}, {"_id": 0, "_key": 0})
    return doc or {}


async def _set(key: str, payload: dict) -> dict:
    payload = {k: v for k, v in payload.items() if k not in ("_id", "_key")}
    payload["updated_at"] = now_iso()
    await db.page_content.update_one(
        {"_key": key},
        {"$set": payload, "$setOnInsert": {"_key": key}},
        upsert=True,
    )
    return await _get(key)


@router.get("/intro")
async def get_intro():
    return await _get("intro")


@router.put("/intro")
async def update_intro(payload: IntroContent, user: str = Depends(require_admin)):
    return await _set("intro", payload.model_dump())


@router.get("/professional")
async def get_professional():
    return await _get("professional")


@router.put("/professional")
async def update_professional(
    payload: ProfessionalContent, user: str = Depends(require_admin)
):
    return await _set("professional", payload.model_dump())


@router.get("/hobbies")
async def get_hobbies():
    return await _get("hobbies")


@router.put("/hobbies")
async def update_hobbies(
    payload: HobbiesContent, user: str = Depends(require_admin)
):
    return await _set("hobbies", payload.model_dump())
