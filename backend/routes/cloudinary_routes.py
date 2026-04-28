"""Cloudinary signed-upload endpoint."""
import os
import time

import cloudinary.utils
from fastapi import APIRouter, Depends, HTTPException, Query

from auth import require_admin

router = APIRouter(prefix="/cloudinary", tags=["cloudinary"])


@router.get("/signature")
async def signature(
    folder: str = Query("uploads/personal-website"),
    resource_type: str = Query("image", pattern="^(image|video)$"),
    user: str = Depends(require_admin),
):
    if not folder.startswith("uploads/"):
        raise HTTPException(status_code=400, detail="folder must start with 'uploads/'")
    timestamp = int(time.time())
    params = {"timestamp": timestamp, "folder": folder}
    sig = cloudinary.utils.api_sign_request(
        params, os.environ["CLOUDINARY_API_SECRET"]
    )
    return {
        "signature": sig,
        "timestamp": timestamp,
        "cloud_name": os.environ["CLOUDINARY_CLOUD_NAME"],
        "api_key": os.environ["CLOUDINARY_API_KEY"],
        "folder": folder,
        "resource_type": resource_type,
    }
