"""UI translations: per-key x per-language. Plus MyMemory translate proxy."""
from typing import Dict

import httpx
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from auth import require_admin
from db import db

router = APIRouter(tags=["translations"])

SUPPORTED_LANGS = ["en", "ja", "nl"]


class TranslationUpdate(BaseModel):
    values: Dict[str, str]  # {"en": "...", "ja": "...", "nl": "..."}


class TranslateRequest(BaseModel):
    text: str
    from_lang: str = "en"
    to_lang: str


# ---------- UI translations CRUD ----------
@router.get("/translations")
async def get_translations():
    """Return all UI translations grouped as { lang: { dotted.key: value } } for i18next."""
    docs = await db.translations.find({}, {"_id": 0}).to_list(5000)
    out: Dict[str, Dict[str, str]] = {lang: {} for lang in SUPPORTED_LANGS}
    for d in docs:
        key = d.get("key")
        for lang in SUPPORTED_LANGS:
            v = d.get(lang)
            if v is not None:
                out[lang][key] = v
    return out


@router.get("/translations/keys")
async def get_translation_keys(user: str = Depends(require_admin)):
    """Admin view: list every key with all language values."""
    docs = await db.translations.find({}, {"_id": 0}).sort("key", 1).to_list(5000)
    return docs


@router.put("/translations/{key:path}")
async def update_translation(
    key: str, body: TranslationUpdate, user: str = Depends(require_admin)
):
    update = {f"{lang}": body.values[lang] for lang in SUPPORTED_LANGS if lang in body.values}
    if not update:
        raise HTTPException(status_code=400, detail="No values provided")
    await db.translations.update_one(
        {"key": key},
        {"$set": update, "$setOnInsert": {"key": key}},
        upsert=True,
    )
    doc = await db.translations.find_one({"key": key}, {"_id": 0})
    return doc


# ---------- MyMemory free translate proxy ----------
def _chunks(text: str, max_len: int = 480):
    """Split text into chunks of <= max_len, preserving paragraph boundaries when possible."""
    paragraphs = text.split("\n\n")
    out, cur = [], ""
    for p in paragraphs:
        candidate = (cur + "\n\n" + p) if cur else p
        if len(candidate) <= max_len:
            cur = candidate
            continue
        if cur:
            out.append(cur)
            cur = ""
        if len(p) <= max_len:
            cur = p
        else:
            # Paragraph too long — split by sentence delimiters.
            buf = ""
            for sentence in p.replace("! ", "!|").replace("? ", "?|").replace(". ", ".|").split("|"):
                if len(buf) + len(sentence) + 1 <= max_len:
                    buf = (buf + " " + sentence) if buf else sentence
                else:
                    if buf:
                        out.append(buf)
                    if len(sentence) <= max_len:
                        buf = sentence
                    else:
                        # Fallback: hard-split very long sentence.
                        for i in range(0, len(sentence), max_len):
                            out.append(sentence[i : i + max_len])
                        buf = ""
            if buf:
                cur = buf
    if cur:
        out.append(cur)
    return out


@router.post("/translate")
async def translate(body: TranslateRequest, user: str = Depends(require_admin)):
    if body.from_lang not in SUPPORTED_LANGS or body.to_lang not in SUPPORTED_LANGS:
        raise HTTPException(status_code=400, detail="Unsupported language")
    if body.from_lang == body.to_lang:
        return {"translated": body.text}
    if not body.text.strip():
        return {"translated": ""}

    pieces = _chunks(body.text)
    translated_pieces = []
    async with httpx.AsyncClient(timeout=30.0) as client:
        for piece in pieces:
            try:
                r = await client.get(
                    "https://api.mymemory.translated.net/get",
                    params={
                        "q": piece,
                        "langpair": f"{body.from_lang}|{body.to_lang}",
                    },
                )
                data = r.json()
                if data.get("responseStatus") == 200 or data.get("responseStatus") == "200":
                    translated_pieces.append(data["responseData"]["translatedText"])
                else:
                    # Quota or other failure — surface but don't crash.
                    detail = data.get("responseDetails", "Translation failed")
                    raise HTTPException(status_code=502, detail=detail)
            except httpx.RequestError as e:
                raise HTTPException(status_code=502, detail=f"Network error: {e}")
    return {"translated": "\n\n".join(translated_pieces)}
