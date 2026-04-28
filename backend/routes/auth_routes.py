"""Auth: login + me."""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from auth import create_access_token, require_admin, verify_password
from db import db

router = APIRouter(prefix="/auth", tags=["auth"])


class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


@router.post("/login", response_model=TokenResponse)
async def login(body: LoginRequest):
    admin = await db.admin_users.find_one({"username": body.username}, {"_id": 0})
    if not admin or not verify_password(body.password, admin["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    return TokenResponse(access_token=create_access_token(body.username))


@router.get("/me")
async def me(user: str = Depends(require_admin)):
    return {"username": user}
